<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FormationController;

Route::apiResource('formations', FormationController::class);
