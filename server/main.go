package main

import (
	"embed"
	"encoding/json"
	"io/fs"
	"log"
	"math/rand"
	"net/http"
	"os"
	"sync"
)

//go:embed web
var webFS embed.FS

var (
	mu   sync.Mutex
	best int // 0 means "no best yet"
)

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/start", handleStart)
	mux.HandleFunc("POST /api/score", handleScore)

	// Serve the embedded React build for everything else.
	static, err := fs.Sub(webFS, "web")
	if err != nil {
		log.Fatal(err)
	}
	mux.Handle("/", http.FileServer(http.FS(static)))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("reaction-timer listening on :%s", port)
	log.Fatal(http.ListenAndServe(":"+port, mux))
}

// handleStart returns a random delay before the button should turn green.
func handleStart(w http.ResponseWriter, r *http.Request) {
	delayMs := 1500 + rand.Intn(3500) // 1500..4999
	writeJSON(w, map[string]int{"delayMs": delayMs})
}

// handleScore records a reaction time and returns the best so far.
func handleScore(w http.ResponseWriter, r *http.Request) {
	var body struct {
		ReactionMs int `json:"reactionMs"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.ReactionMs <= 0 {
		http.Error(w, "invalid reactionMs", http.StatusBadRequest)
		return
	}

	mu.Lock()
	if best == 0 || body.ReactionMs < best {
		best = body.ReactionMs
	}
	current := best
	mu.Unlock()

	writeJSON(w, map[string]int{"best": current})
}

func writeJSON(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(v)
}
