<?php

namespace App\Models\Concerns;

use App\Support\Audit;
use Illuminate\Database\Eloquent\Model;

// Add "use Audited;" to a model and every create and update is logged: who, what, old, new, when.
trait Audited
{
    protected static function bootAudited(): void
    {
        static::created(function (Model $model) {
            Audit::record(class_basename($model).'.created', $model, ['new' => Audit::clean($model->getAttributes())], auth()->id());
        });

        static::updated(function (Model $model) {
            $new = Audit::clean($model->getChanges());
            if ($new === []) {
                return;
            }
            $old = Audit::clean(array_intersect_key($model->getOriginal(), $new));
            Audit::record(class_basename($model).'.updated', $model, ['old' => $old, 'new' => $new], auth()->id());
        });
    }
}