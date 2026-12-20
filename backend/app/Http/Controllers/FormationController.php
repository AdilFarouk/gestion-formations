<?php

namespace App\Http\Controllers;

use App\Models\Formation;
use Illuminate\Http\Request;

class FormationController extends Controller
{
    // GET /api/formations (avec recherche optionnelle ?recherche=...)
    public function index(Request $request)
    {
        $recherche = $request->input('recherche');

        $formations = Formation::query()
            ->when($recherche, function ($query, $recherche) {
                $query->where('nom', 'like', "%{$recherche}%");
            })
            ->latest()
            ->get();

        return response()->json($formations);
    }

    // POST /api/formations
    public function store(Request $request)
    {
        $donnees = $request->validate([
            'nom' => 'required|string|max:255',
            'description' => 'required|string',
            'date_debut' => 'required|date',
            'duree_heures' => 'required|integer|min:1',
            'prix' => 'required|numeric|min:0',
            'statut' => 'required|in:Planifiée,En cours,Terminée',
        ]);

        $formation = Formation::create($donnees);

        return response()->json($formation, 201);
    }

    // GET /api/formations/{formation}
    public function show(Formation $formation)
    {
        return response()->json($formation);
    }

    // PUT /api/formations/{formation}
    public function update(Request $request, Formation $formation)
    {
        $donnees = $request->validate([
            'nom' => 'required|string|max:255',
            'description' => 'required|string',
            'date_debut' => 'required|date',
            'duree_heures' => 'required|integer|min:1',
            'prix' => 'required|numeric|min:0',
            'statut' => 'required|in:Planifiée,En cours,Terminée',
        ]);

        $formation->update($donnees);

        return response()->json($formation);
    }

    // DELETE /api/formations/{formation}
    public function destroy(Formation $formation)
    {
        $formation->delete();

        return response()->json(['message' => 'Formation supprimée avec succès.']);
    }
}
