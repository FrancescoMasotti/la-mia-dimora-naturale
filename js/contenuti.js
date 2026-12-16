/* =========================================
   LA MIA DIMORA NATURALE
   CONTENUTI DEL CALENDARIO
   =========================================

   COME MODIFICARE UNA SORPRESA:

   type:
   - "message"  = messaggio
   - "image"    = fotografia
   - "video"    = video
   - "audio"    = registrazione audio
   - "song"     = canzone
   - "memory"   = ricordo
   - "dedication" = dedica
   - "riddle"   = indovinello
   - "coupon"   = buono regalo
   - "activity" = attività insieme

   Per inserire un link esterno:
   url: "https://..."

   Per inserire un'immagine:
   src: "assets/images/foto.jpg"

   ========================================= */

const surprises = [

    {
        day: 1,
        type: "message",
        title: "Un piccolo inizio",
        content: "Il Natale è fatto di piccoli momenti. Questo è il primo dei 24 che ho preparato per te.",
        icon: "🎁"
    },

    {
        day: 2,
        type: "dedication",
        title: "Una dedica",
        content: "Ci sono persone che rendono ogni posto casa. Oggi voglio dedicare questa piccola sorpresa a te.",
        icon: "❤️"
    },

    {
        day: 3,
        type: "coupon",
        title: "Un buono speciale",
        content: "Questo buono vale una colazione preparata da me!",
        icon: "☕"
    },

    {
        day: 4,
        type: "riddle",
        title: "Un piccolo indovinello",
        content: "Sono piena di luci, decorazioni e sorprese. A dicembre tutti mi aspettano. Chi sono?",
        icon: "✨"
    },

    {
        day: 5,
        type: "message",
        title: "Un pensiero",
        content: "A volte le cose più belle sono anche le più semplici. Come passare del tempo insieme.",
        icon: "💌"
    },

    {
        day: 6,
        type: "image",
        title: "Un'immagine speciale",
        content: "Una piccola fotografia da conservare.",
        src: "assets/images/foto-06.jpg",
        icon: "📷"
    },

    {
        day: 7,
        type: "activity",
        title: "Un momento insieme",
        content: "Oggi scegliamo un film da guardare insieme!",
        icon: "🎬"
    },

    {
        day: 8,
        type: "song",
        title: "Una canzone",
        content: "Una canzone da ascoltare con calma.",
        url: "",
        icon: "🎵"
    },

    {
        day: 9,
        type: "message",
        title: "Un altro giorno",
        content: "Un altro piccolo pensiero per rendere speciale questo dicembre.",
        icon: "⭐"
    },

    {
        day: 10,
        type: "coupon",
        title: "Un aiuto in casa",
        content: "Oggi hai diritto a un aiuto extra da parte mia. Senza lamentarmi!",
        icon: "🏡"
    },

    {
        day: 11,
        type: "memory",
        title: "Un ricordo",
        content: "Qui potrai inserire un ricordo speciale che vorrai condividere.",
        icon: "📖"
    },

    {
        day: 12,
        type: "image",
        title: "Un'altra fotografia",
        content: "Un piccolo ricordo da riguardare.",
        src: "assets/images/foto-12.jpg",
        icon: "📸"
    },

    {
        day: 13,
        type: "dedication",
        title: "Grazie",
        content: "Grazie per tutte le piccole e grandi cose che fai ogni giorno.",
        icon: "🌹"
    },

    {
        day: 14,
        type: "activity",
        title: "Una passeggiata",
        content: "Oggi ci concediamo una passeggiata insieme!",
        icon: "❄️"
    },

    {
        day: 15,
        type: "audio",
        title: "Una voce",
        content: "Una piccola registrazione audio preparata apposta per te.",
        src: "assets/sounds/messaggio-15.mp3",
        icon: "🎙️"
    },

    {
        day: 16,
        type: "riddle",
        title: "Indovina!",
        content: "Qual è la cosa più bella del Natale? La risposta la conosci già!",
        icon: "🧩"
    },

    {
        day: 17,
        type: "cipher",
        title: "Il messaggio segreto",
        content: "Una lettera è arrivata per te. Ma per leggerla dovrai prima decifrarla.",
        icon: "🔐"
    },

    {
        day: 18,
        type: "coupon",
        title: "Una pausa",
        content: "Un buono per un pomeriggio senza pensieri. Oggi ci penso io!",
        icon: "☕"
    },

    {
        day: 19,
        type: "video",
        title: "Un piccolo video",
        content: "Un video speciale preparato per te.",
        src: "assets/videos/video-19.mp4",
        icon: "🎥"
    },

    {
        day: 20,
        type: "dedication",
        title: "Una dedica speciale",
        content: "Le parole non bastano sempre per dire quanto una persona sia importante.",
        icon: "💝"
    },

    {
        day: 21,
        type: "song",
        title: "Una melodia",
        content: "Oggi ascoltiamo una canzone speciale.",
        url: "",
        icon: "🎶"
    },

    {
        day: 22,
        type: "activity",
        title: "Un momento tutto nostro",
        content: "Oggi scegli tu cosa fare insieme!",
        icon: "🎄"
    },

    {
        day: 23,
        type: "message",
        title: "Quasi Natale",
        content: "Manca pochissimo. Spero che questo piccolo calendario ti abbia regalato qualche sorriso.",
        icon: "⭐"
    },

    {
        day: 24,
        type: "special",
        title: "La sorpresa finale",
        content: "La sorpresa più importante deve ancora essere scelta. Questo spazio è riservato a qualcosa di speciale.",
        icon: "🎁"
    }

];
