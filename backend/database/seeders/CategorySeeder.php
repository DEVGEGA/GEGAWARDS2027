<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    // The 30 honours from the client's notes (14 December). IDs 1 to 20 voting, 21 to 24 jury, 25 to 30 tributes.
    // Safe to run twice: existing rows are never overwritten.
    public function run(): void
    {
        $voting = [
            'Governance & Public Service' => ['Commissioner', 'State Lawmaker', 'Federal Lawmaker', 'Woman in Public Service'],
            'Social Impact' => ['University', 'Health Professional', 'Philanthropist', 'NGO', 'Young Achiever'],
            'Business & Industry' => ['Manufacturing', 'Agricultural', 'Real Estate', 'Logistics', 'FMCG', 'Environmental Compliance Company'],
            'Creative Excellence' => ['Musician', 'Film Maker', 'Content Creator', 'Fashion Designer', 'Entertainment Personality'],
        ];

        $rows = [];
        foreach ($voting as $group => $names) {
            foreach ($names as $name) {
                $rows[] = [$name, $group, 'voting'];
            }
        }
        foreach (['Elder Statesman', 'Diaspora Impact', 'Titan of the State', 'Person of the Year'] as $name) {
            $rows[] = [$name, 'Jury Honours', 'jury'];
        }
        foreach (['Shapers of Ogun', 'Shapers of Ogun', 'Shapers of Ogun', 'Shapers of Ogun', 'Pillar of Ogun', 'Posthumous Honour'] as $name) {
            $rows[] = [$name, 'GEGA Tributes', 'tribute'];
        }

        $seen = [];
        foreach ($rows as $index => [$name, $group, $kind]) {
            $slug = Str::slug($name);
            $seen[$slug] = ($seen[$slug] ?? 0) + 1;
            if ($name === 'Shapers of Ogun') {
                $slug .= '-'.$seen[$slug];
            }
            Category::firstOrCreate(['slug' => $slug], [
                'id' => $index + 1,
                'name' => $name,
                'group_name' => $group,
                'kind' => $kind,
                'sort_order' => $index + 1,
            ]);
        }
    }
}