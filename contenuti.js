// Compilare solo con informazioni approvate dalla barberia.
// Le stesse voci alimentano la pagina e il percorso di prenotazione.
window.rubini = {
  services: [
    {
      id: 'taglio', name: 'Taglio', price: null, duration: null, photo: 'ricci',
      description: 'Raccontaci come sistemi i capelli la mattina. Scegliamo un taglio che ti venga naturale portare anche a casa.'
    },
    {
      id: 'barba', name: 'Barba', price: null, duration: null, photo: 'barba',
      description: 'Ci dici tu dove tenerla piena e dove accorciarla. Poi rifiniamo i contorni sulle guance e sul collo.'
    },
    {
      id: 'taglio-barba', name: 'Taglio e barba', price: null, duration: null, photo: 'gesto',
      description: 'Partiamo dai capelli e passiamo alla barba. Alla fine diamo insieme un’ultima occhiata allo specchio.'
    }
  ],
  team: [
    {
      id: 'poltrona-01', image: 'barbiere', label: 'Poltrona 01',
      name: null, bio: null, passion: null, quote: null,
      prompt: 'Del tuo ultimo taglio, cosa vorresti tenere?'
    },
    {
      id: 'poltrona-02', image: 'collega', label: 'Poltrona 02',
      name: null, bio: null, passion: null, quote: null,
      prompt: 'E se oggi provassimo qualcosa di diverso?'
    }
  ],
  // Una voce per recensione, con text e author autorizzati.
  reviews: [],
  contacts: {
    address: null, directions: null, hours: [], phone: null, instagram: null
  },
  heroVideo: null,
  atmosphere: ['ingresso', 'bottega', 'pennello', 'forbici', 'in-bottega', 'specchio'],
  portraits: ['ricci', 'corto', 'barba'],
  // Didascalia, descrizione accessibile, centro fotografico e larghezza originale.
  photos: {
    'in-bottega': ['Due chiacchiere', 'Il barbiere e un cliente si scambiano un sorriso in poltrona', '50% 40%', 1254],
    ingresso: ['La porta aperta', 'La porta verde della bottega aperta sulla strada', '50% 53%', 1122],
    bottega: ['La tua poltrona', 'Poltrona in pelle bordeaux davanti allo specchio della barberia', '61% 55%', 1536],
    pennello: ['Il rito della barba', 'Pennello da barba e ciotola di schiuma accanto alle piastrelle verdi', '38% 50%', 1536],
    forbici: ['Gli strumenti', 'Forbici e pettine su un telo di lino', '50% 50%', 1122],
    specchio: ['Allo specchio', 'Il cliente si guarda nel grande specchio con la cornice in legno', '50% 42%', 1122],
    ricci: ['Riccio naturale', 'Taglio mosso con volume naturale e lati corti', '51% 42%', 1122],
    corto: ['Corto sfumato', 'Taglio corto con una sfumatura bassa, di profilo', '50% 42%', 1122],
    barba: ['Barba piena', 'Capelli pettinati indietro e barba corta e piena', '50% 40%', 1122],
    gesto: ['La sfumatura', 'Rifinitura della sfumatura sulla tempia con il regolacapelli', '74% 44%', 1672],
    barbiere: ['In bottega', 'Barbiere con baffi e grembiule nero alla sua postazione', '50% 34%', 1122],
    collega: ['In bottega', 'Barbiere con camicia scura accanto allo specchio', '48% 35%', 1122]
  }
}
