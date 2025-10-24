const input = document.getElementById('poke_input');
const btn = document.getElementById('search_btn');
const message = document.getElementById('message');
const pokeNameEl = document.getElementById('poke_name');
const pokeDataEl = document.getElementById('poke_data');

btn.addEventListener('click', () => fetchPokemon());
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') fetchPokemon();
});

async function fetchPokemon() {
  const raw = input.value.trim();
  if (!raw) {
    showMessage('Escribe el nombre de un Pokémon.', 'info');
    return;
  }

  const name = raw.toLowerCase();
  const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`;

  setLoading(true);
  clearResult();

  try {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 404) {
        showMessage('No se encontró el Pokémon. Intenta de nuevo.', 'error');
      } else {
        showMessage('Error en la petición. Intenta más tarde.', 'error');
      }
      setLoading(false);
      return;
    }

    const data = await res.json();
    renderPokemon(data);
    showMessage('', ''); 
  } catch (err) {
    showMessage('Error de red. Revisa tu conexión.', 'error');
  } finally {
    setLoading(false);
  }
}

function renderPokemon(data) {
  const name = (data.name || '').replace(/^./, c => c.toUpperCase());
  pokeNameEl.textContent = `${name} (#${String(data.id).padStart(3, '0')})`;

  const imgSrc = data.sprites?.front_default || data.sprites?.other?.['official-artwork']?.front_default || '';
  if (imgSrc) {
    pokeDataEl.innerHTML = `<img src="${imgSrc}" alt="${name}">`;
  } else {
    pokeDataEl.innerHTML = '<div>No hay imagen disponible</div>';
  }

  const types = (data.types || []).map(t => t.type.name).join(', ');
  const height = data.height != null ? `${data.height / 10} m` : '—';
  const weight = data.weight != null ? `${data.weight / 10} kg` : '—';

  const info = document.createElement('div');
  info.innerHTML = `
    <p>Tipos: ${types || '—'}</p>
    <p>Altura: ${height} — Peso: ${weight}</p>
  `;
  pokeDataEl.appendChild(info);
}

function clearResult() {
  pokeNameEl.textContent = '';
  pokeDataEl.innerHTML = '';
}

function setLoading(isLoading) {
  if (isLoading) {
    btn.disabled = true;
    showMessage('Cargando...', 'info');
  } else {
    btn.disabled = false;
  }
}

function showMessage(text, type) {
  message.textContent = text;
  message.style.color = type === 'error' ? '#d63031' : '#333';
}
