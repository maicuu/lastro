<?php

use App\Enums\ActivityStatus;
use App\Enums\CategoryColor;
use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Progress\ProgressCalculator;

function fakeCategory(int $id, ?int $maxHours, string $name = 'Extensão'): ActivityCategory
{
    return (new ActivityCategory)->forceFill([
        'id' => $id, 'name' => $name, 'description' => null,
        'max_hours' => $maxHours, 'color' => CategoryColor::Green,
    ]);
}

function fakeActivity(int $categoryId, int $hours, ActivityStatus $status): Activity
{
    return (new Activity)->forceFill([
        'activity_category_id' => $categoryId, 'hours' => $hours, 'status' => $status,
    ]);
}

it('starts with nothing integrated', function () {
    $progress = (new ProgressCalculator)->calculate(200, [fakeCategory(1, 60)], []);

    expect($progress->counted)->toBe(0)
        ->and($progress->remaining)->toBe(200)
        ->and($progress->percent)->toBe(0)
        ->and($progress->completed)->toBeFalse();
});

it('counts approved hours under the cap', function () {
    $progress = (new ProgressCalculator)->calculate(200, [fakeCategory(1, 60)], [
        fakeActivity(1, 52, ActivityStatus::Approved),
    ]);

    $extensao = $progress->category(1);
    expect($extensao->counted)->toBe(52)
        ->and($extensao->excess)->toBe(0)
        ->and($extensao->remainingCapacity)->toBe(8);
});

it('caps approved hours at the category limit', function () {
    $progress = (new ProgressCalculator)->calculate(200, [fakeCategory(1, 60)], [
        fakeActivity(1, 40, ActivityStatus::Approved),
        fakeActivity(1, 32, ActivityStatus::Approved),
    ]);

    expect($progress->category(1)->counted)->toBe(60)
        ->and($progress->category(1)->excess)->toBe(12)
        ->and($progress->category(1)->remainingCapacity)->toBe(0)
        ->and($progress->counted)->toBe(60);
});

it('counts uncapped categories exactly once (legacy double-count regression)', function () {
    $progress = (new ProgressCalculator)->calculate(200, [fakeCategory(1, null)], [
        fakeActivity(1, 30, ActivityStatus::Approved),
    ]);

    expect($progress->counted)->toBe(30)
        ->and($progress->category(1)->remainingCapacity)->toBeNull();
});

it('keeps pending hours apart from the counted total', function () {
    $progress = (new ProgressCalculator)->calculate(200, [fakeCategory(1, 60)], [
        fakeActivity(1, 20, ActivityStatus::Pending),
    ]);

    expect($progress->category(1)->pending)->toBe(20)
        ->and($progress->counted)->toBe(0);
});

it('ignores rejected activities', function () {
    $progress = (new ProgressCalculator)->calculate(200, [fakeCategory(1, 60)], [
        fakeActivity(1, 15, ActivityStatus::Rejected),
    ]);

    expect($progress->category(1)->approved)->toBe(0)
        ->and($progress->category(1)->pending)->toBe(0);
});

it('completes the course at the required hours', function () {
    $progress = (new ProgressCalculator)->calculate(200, [fakeCategory(1, 120, 'Ensino'), fakeCategory(2, 120, 'Pesquisa')], [
        fakeActivity(1, 115, ActivityStatus::Approved),
        fakeActivity(2, 115, ActivityStatus::Approved),
    ]);

    expect($progress->counted)->toBe(230)
        ->and($progress->remaining)->toBe(0)
        ->and($progress->percent)->toBe(100)
        ->and($progress->completed)->toBeTrue();
});

it('previews how much of a validation would count', function () {
    $calculator = new ProgressCalculator;
    $progress = $calculator->calculate(200, [fakeCategory(1, 60)], [fakeActivity(1, 52, ActivityStatus::Approved)]);

    $impact = $calculator->impact($progress->category(1), 12);

    expect($impact->wouldCount)->toBe(8)->and($impact->wouldExceed)->toBe(4);
});

it('previews the full impact when the category has no cap', function () {
    $calculator = new ProgressCalculator;
    $progress = $calculator->calculate(200, [fakeCategory(1, null)], []);

    expect($calculator->impact($progress->category(1), 12)->toArray())
        ->toBe(['hours' => 12, 'wouldCount' => 12, 'wouldExceed' => 0]);
});
