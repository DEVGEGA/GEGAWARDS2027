<?php

namespace App\Http\Controllers;

use App\Models\Category;

class CategoryController extends Controller
{
    // The 24 honours that take nominations, in order.
    public function categories()
    {
        $data = Category::nominable()->orderBy('sort_order')->get()->map(fn (Category $c) => [
            'id' => $c->id,
            'slug' => $c->slug,
            'name' => $c->name,
            'group' => $c->group_name,
            'kind' => $c->kind,
            'description' => $c->description ?? '',
        ])->values();

        return response()->json(['data' => $data]);
    }

    // All 30 honours: voting, jury and tributes.
    public function honours()
    {
        $data = Category::orderBy('sort_order')->get()->map(fn (Category $c) => [
            'id' => $c->id,
            'name' => $c->name,
            'group' => $c->kind,
            'description' => $c->description ?? '',
        ])->values();

        return response()->json(['data' => $data]);
    }
}