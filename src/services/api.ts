import axios from 'axios';

const API_KEY_GOOGLE_MAPS = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
});

// Serviço de roteirização usando Google Maps Directions API
export const roteirizarPontos = async (pontos: string[], origem?: string) => {
  if (!API_KEY_GOOGLE_MAPS) {
    console.warn('API Key do Google Maps não configurada. Usando ordem original.');
    return { ordem: pontos, distancia: 0, tempo: 0 };
  }

  try {
    // Se há origem definida, separar dos waypoints
    const pontosParaRoteirizar = origem 
      ? pontos.filter(p => p !== origem)
      : pontos.slice(1, -1); // Remove primeiro e último para usar como origem/destino
    
    const waypoints = pontosParaRoteirizar.map(p => p).join('|');
    const origin = origem || pontos[0];
    const destination = pontos[pontos.length - 1];

    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/directions/json`,
      {
        params: {
          origin: origin,
          destination: destination,
          waypoints: waypoints ? `optimize:true|${waypoints}` : undefined,
          key: API_KEY_GOOGLE_MAPS,
          language: 'pt-BR',
        },
      }
    );

    if (response.data.status === 'OK' && response.data.routes[0]) {
      const route = response.data.routes[0];
      
      // Se há waypoints otimizados
      if (route.waypoint_order && route.waypoint_order.length > 0) {
        const ordemOtimizada = route.waypoint_order.map((idx: number) => pontosParaRoteirizar[idx]);
        const distancia = route.legs.reduce((acc: number, leg: any) => acc + leg.distance.value, 0) / 1000; // km
        const tempo = route.legs.reduce((acc: number, leg: any) => acc + leg.duration.value, 0) / 60; // minutos

        return {
          ordem: [origin, ...ordemOtimizada, destination],
          distancia,
          tempo,
        };
      } else {
        // Sem waypoints, apenas origem e destino
        const distancia = route.legs[0]?.distance?.value ? route.legs[0].distance.value / 1000 : 0;
        const tempo = route.legs[0]?.duration?.value ? route.legs[0].duration.value / 60 : 0;
        
        return {
          ordem: [origin, destination],
          distancia,
          tempo,
        };
      }
    }
  } catch (error) {
    console.error('Erro ao roteirizar:', error);
  }

  return { ordem: pontos, distancia: 0, tempo: 0 };
};

// Função para enviar rota via WhatsApp
export const enviarRotaWhatsApp = (rota: string, telefone: string) => {
  const mensagem = encodeURIComponent(rota);
  window.open(`https://wa.me/${telefone}?text=${mensagem}`, '_blank');
};

