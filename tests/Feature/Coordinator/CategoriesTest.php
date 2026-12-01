<?php

use App\Models\Activity;
use App\Models\ActivityCategory;

beforeEach(function () {
    $this->course = makeCourse();
    $this->coordinator = coordinatorOf($this->course);
});

it('creates capped and uncapped categories', function () {
    $this->actingAs($this->coordinator)->post(route('coordinator.categories.store'), ['name' => 'Extensão', 'max_hours' => 60])
        ->assertRedirect(route('coordinator.categories.index'));
    $this->actingAs($this->coordinator)->post(route('coordinator.categories.store'), ['name' => 'Pesquisa'])
        ->assertRedirect(route('coordinator.categories.index'));

    expect($this->course->categories()->pluck('max_hours', 'name')->all())->toBe(['Extensão' => 60, 'Pesquisa' => null]);
});

it('rejects a duplicated name in the same course', function () {
    ActivityCategory::factory()->for($this->course)->create(['name' => 'Extensão']);

    $this->actingAs($this->coordinator)->post(route('coordinator.categories.store'), ['name' => 'Extensão'])
        ->assertSessionHasErrors(['name' => 'Já existe uma categoria com este nome no curso. Use outro nome.']);
});

it('removes the cap when it is left blank on update', function () {
    $category = ActivityCategory::factory()->for($this->course)->create(['max_hours' => 60]);

    $this->actingAs($this->coordinator)->put(route('coordinator.categories.update', $category), ['name' => $category->name])
        ->assertRedirect(route('coordinator.categories.index'));

    expect($category->fresh()->max_hours)->toBeNull();
});

it('refuses to delete a category with activities', function () {
    $category = ActivityCategory::factory()->for($this->course)->create();
    Activity::factory()->for($category, 'category')->create();

    $this->actingAs($this->coordinator)->delete(route('coordinator.categories.destroy', $category))->assertRedirect();

    expect(ActivityCategory::whereKey($category->id)->exists())->toBeTrue();
});

it('deletes an empty category', function () {
    $category = ActivityCategory::factory()->for($this->course)->create();

    $this->actingAs($this->coordinator)->delete(route('coordinator.categories.destroy', $category))
        ->assertRedirect(route('coordinator.categories.index'));

    expect(ActivityCategory::whereKey($category->id)->exists())->toBeFalse();
});

it('cannot touch categories of another course', function () {
    $foreign = ActivityCategory::factory()->create();

    $this->actingAs($this->coordinator)->put(route('coordinator.categories.update', $foreign), ['name' => 'Outra'])->assertForbidden();
    $this->actingAs($this->coordinator)->delete(route('coordinator.categories.destroy', $foreign))->assertForbidden();
});

it('lists the course categories with color and activity count', function () {
    $category = ActivityCategory::factory()->for($this->course)->create(['name' => 'Ensino', 'max_hours' => 40]);
    Activity::factory()->count(2)->for($category, 'category')->create();
    ActivityCategory::factory()->create();

    $this->actingAs($this->coordinator)->get(route('coordinator.categories.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('coordinator/categories/index')
            ->has('categories', 1)
            ->where('categories.0.name', 'Ensino')
            ->where('categories.0.maxHours', 40)
            ->where('categories.0.activitiesCount', 2)
            ->where('categories.0.color', $category->color?->value));
});

it('gives each new category the next free color', function () {
    foreach (['Ensino', 'Pesquisa', 'Extensão'] as $name) {
        $this->actingAs($this->coordinator)->post(route('coordinator.categories.store'), ['name' => $name]);
    }

    $colors = $this->course->categories()->pluck('color')->map(fn ($color) => $color?->value);

    expect($colors)->toHaveCount(3)->and($colors->unique())->toHaveCount(3);
});
