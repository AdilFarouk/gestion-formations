<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FormationController;

Route::get('/', function () {
    return redirect()->route('formations.index');
});

Route::resource('formations', FormationController::class);
