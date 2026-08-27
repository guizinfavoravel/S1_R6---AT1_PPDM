import React, { useRef, useState } from 'react';
import {View,Text,TouchableOpacity,StyleSheet,Image,ActivityIndicator,Alert,} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {solicitarPermissaoLocalizacao,obterLocalizacaoAtual} from '../Services/Locationservice';

export default function EnderecoScreen() {
  const cameraRef = useRef(null);

  const [permissaoCamera, solicitarPermissaoCamera] = useCameraPermissions();
  const [permissaoLocalizacaoConcedida, setPermissaoLocalizacaoConcedida] = useState(false);

  const [carregando, setCarregando] = useState(false);
  const [foto, setFoto] = useState(null);
  const [localizacao, setLocalizacao] = useState(null);

  async function garantirPermissoes() {
    if (!permissaoCamera || !permissaoCamera.granted) {
      const resultadoCamera = await solicitarPermissaoCamera();
      if (!resultadoCamera.granted) {
        Alert.alert('Permissão necessária', 'É preciso permitir o uso da câmera para continuar.');
        return false;
      }
    }

    const localizacaoOk = await solicitarPermissaoLocalizacao();
    setPermissaoLocalizacaoConcedida(localizacaoOk);

    if (!localizacaoOk) {
      Alert.alert('Permissão necessária', 'É preciso permitir o acesso à localização para continuar.');
      return false;
    }

    return true;
  }

  async function tirarFoto() {
    const permissoesOk = await garantirPermissoes();
    if (!permissoesOk || !cameraRef.current) return;

    try {
      setCarregando(true);

      const [fotoCapturada, dadosLocalizacao] = await Promise.all([
        cameraRef.current.takePictureAsync({ quality: 0.7 }),
        obterLocalizacaoAtual(),
      ]);

      setFoto(fotoCapturada);
      setLocalizacao(dadosLocalizacao);
    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível capturar a foto ou obter a localização.');
      console.log(erro);
    } finally {
      setCarregando(false);
    }
  }

  function tirarNovamente() {
    setFoto(null);
    setLocalizacao(null);
  }

  if (!permissaoCamera) {
    return (
      <SafeAreaView style={styles.centro}>
        <ActivityIndicator size="large" color="#D50000" />
      </SafeAreaView>
    );
  }

  if (!permissaoCamera.granted) {
    return (
      <SafeAreaView style={styles.centro}>
        <Text style={styles.textoPermissao}>
          Precisamos da sua permissão para usar a câmera
        </Text>
        <TouchableOpacity style={styles.botao} onPress={garantirPermissoes}>
          <Text style={styles.textoBotao}>Conceder permissão</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (foto) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.previewContainer}>
          <Image source={{ uri: foto.uri }} style={styles.previewImagem} />

          {localizacao && (
            <View style={styles.overlay}>
              <Text style={styles.overlayTexto}>
                {localizacao.enderecoFormatado}
              </Text>
              <Text style={styles.overlayTexto}>
                Lat: {localizacao.latitude.toFixed(6)}  Long: {localizacao.longitude.toFixed(6)}
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.botao} onPress={tirarNovamente}>
          <Text style={styles.textoBotao}>Tirar outra foto</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />

      <TouchableOpacity
        style={styles.botaoCapturar}
        onPress={tirarFoto}
        disabled={carregando}
        activeOpacity={0.8}
      >
        {carregando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.textoBotao}>Capturar local</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F5F5F5',
  },
  textoPermissao: {
    fontSize: 16,
    textAlign: 'center',
    color: '#111111',
    marginBottom: 16,
  },
  camera: {
    flex: 1,
  },
  botaoCapturar: {
    backgroundColor: '#D50000',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botao: {
    backgroundColor: '#D50000',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    margin: 16,
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    flex: 1,
  },
  previewImagem: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: 12,
  },
  overlayTexto: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});