import * as Location from 'expo-location';

export async function solicitarPermissaoLocalizacao() {
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  return status === 'granted';
}

export async function obterLocalizacaoAtual() {
  const localizacao =
    await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

  const { latitude, longitude } = localizacao.coords;

  let enderecoFormatado = 'Endereço não encontrado';

  try {
    const enderecos = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (enderecos.length > 0) {
      const endereco = enderecos[0];

      enderecoFormatado = `${endereco.street || ''}, ${endereco.streetNumber || ''} - ${endereco.district || ''}, ${endereco.city || ''} - ${endereco.region || ''}`;
    }
  } catch (erro) {
    console.log('Erro ao buscar endereço:', erro);
  }

  return {
    latitude,
    longitude,
    enderecoFormatado,
  };
}