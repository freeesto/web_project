<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\Request;

class NoteController extends Controller
{
    // 1. LIRE : Récupérer uniquement les notes de l'utilisateur connecté
    public function index(Request $request)
    {
        return Note::where('user_id', $request->user()->id)
                   ->orderBy('created_at', 'desc')
                   ->get();
    }

    // 2. CRÉER : Enregistrer une nouvelle note
    public function store(Request $request)
    {
        $data = $request->validate([
            'title'    => 'required|string|max:100',
            'content'  => 'nullable|string',
            'priority' => 'required|in:basse,moyenne,haute',
        ]);

        $note = Note::create([
            'title'    => $data['title'],
            'content'  => $data['content'] ?? '',
            'priority' => $data['priority'],
            'user_id'  => $request->user()->id,
        ]);

        return response()->json($note, 201);
    }

    // 3. MODIFIER : Mettre à jour une note (AJOUTÉ)
    public function update(Request $request, $id)
    {
        // SÉCURITÉ : on vérifie que la note appartient à l'utilisateur connecté
        $note = Note::where('id', $id)
                    ->where('user_id', $request->user()->id)
                    ->firstOrFail();

        $data = $request->validate([
            'title'    => 'required|string|max:100',
            'content'  => 'nullable|string',
            'priority' => 'required|in:basse,moyenne,haute',
        ]);

        $note->update($data);

        return response()->json($note);
    }

    // 4. SUPPRIMER : Effacer une note précise
    public function destroy(Request $request, $id)
    {
        // SÉCURITÉ : on vérifie que la note appartient à l'utilisateur connecté
        $note = Note::where('id', $id)
                    ->where('user_id', $request->user()->id)
                    ->firstOrFail();

        $note->delete();

        return response()->json(['message' => 'Note supprimée']);
    }
}