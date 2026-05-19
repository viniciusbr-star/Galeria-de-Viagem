class Foto {
  constructor(url, legenda, lat, lon) {
    this.url = url;
    this.legenda = legenda;
    this.localizacao = { lat, lon };
    this.dataCriacao = new Date();
  }

  obterCordenadas() {
    return `Lat: ${this.localizacao.lat.toFixed(2)}, Lon: ${this.localizacao.lon.toFixed(2)}`;
  }

  getResumo() {
    const data = new Date(this.dataCriacao);
    return `${this.legenda} - Capturada em: ${data.toLocaleDateString()}`;
  }
}

const btnAdicionar = document.querySelector("#btn-adicionar");
const btnLocalizacao = document.querySelector("#btn-localizacao");
const btnCapturar = document.querySelector("#btn-capturar");
const galeria = document.querySelector("#galeria");
const videoElement = document.querySelector("#webcam");
const canvas = document.querySelector("#canvas");
const iptUrl = document.querySelector("#ipt-url");

let urlTemporariaDaCamera = "";

// --- INICIAR CÂMERA ---
async function iniciarCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoElement.srcObject = stream;
  } catch (err) {
    console.error("Erro na câmera: ", err);
  }
}
iniciarCamera();

// --- LÓGICA DO GPS ---
const obterLocalizacao = () => {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      (err) => reject("Erro ao obter localização.")
    );
  });
};

btnLocalizacao.addEventListener("click", async () => {
  try {
    const coords = await obterLocalizacao();
    document.querySelector("#ipt-lat").value = coords.latitude;
    document.querySelector("#ipt-lon").value = coords.longitude;
  } catch (err) { alert(err); }
});

// --- TIRAR FOTO PELA CÂMERA ---
btnCapturar.addEventListener("click", () => {
  const contexto = canvas.getContext("2d");
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;
  contexto.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
  
  urlTemporariaDaCamera = canvas.toDataURL("image/jpeg");
  iptUrl.value = "Imagem capturada pela câmera!";
  iptUrl.disabled = true;
  alert("Foto capturada com sucesso!");
});

// --- BOTÃO ADICIONAR (FINAL) ---
btnAdicionar.addEventListener("click", () => {
  const legenda = document.querySelector("#ipt-legenda").value;
  const lat = parseFloat(document.querySelector("#ipt-lat").value);
  const lon = parseFloat(document.querySelector("#ipt-lon").value);
  
  let urlFinal = urlTemporariaDaCamera ? urlTemporariaDaCamera : iptUrl.value;

  if (!urlFinal || urlFinal === "Imagem capturada pela câmera!" || !legenda || isNaN(lat)) {
    return alert("Preencha todos os campos, a localização e a imagem!");
  }

  const novaFoto = new Foto(urlFinal, legenda, lat, lon);
  const card = document.createElement("div");
  card.className = "card-foto";

  card.innerHTML = `
    <img src="${novaFoto.url}" alt="${novaFoto.legenda}">
    <div class="card-info"> 
      <h3>${novaFoto.legenda}</h3>
      <p><strong>Resumo:</strong> ${novaFoto.getResumo()}</p>
      <div>📍 ${novaFoto.obterCordenadas()}</div>
    </div>
  `;

  galeria.prepend(card);

  // Limpar tudo para a próxima
  iptUrl.value = "";
  iptUrl.disabled = false;
  urlTemporariaDaCamera = "";
  document.querySelector("#ipt-legenda").value = "";
});