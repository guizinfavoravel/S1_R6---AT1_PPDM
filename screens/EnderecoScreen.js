import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Button,
  ScrollView,
} from 'react-native';
import * as Location from 'expo-location';

export default function EnderecoScreen() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [coords, setCoords] = useState(null);
  const [endereco, setEndereco] = useState({
    rua: '',
    numero: '',
    bairro: '',
    cep: '',
    cidade: '',
    estado: '',
  });

  const buscarEndereco = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // Solicita permissão de acesso à localização
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permissão de localização negada.');
        setLoading(false);
        return;
      }

      // Obtém latitude, longitude e altitude atuais
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCoords({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude,
      });

      // Geocodificação reversa: coordenadas -> endereço
      const resultado = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (resultado && resultado.length > 0) {
        const local = resultado[0];
        setEndereco({
          rua: local.street || '',
          numero: local.streetNumber || '',
          bairro: local.district || local.subregion || '',
          cep: local.postalCode || '',
          cidade: local.city || local.subregion || '',
          estado: local.region || '',
        });
      } else {
        setErrorMsg('Não foi possível encontrar o endereço para esta localização.');
      }
    } catch (error) {
      setErrorMsg('Erro ao obter localização: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    buscarEndereco();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Buscando sua localização...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>Meu Endereço</Text>

      {errorMsg ? (
        <Text style={styles.erro}>{errorMsg}</Text>
      ) : (
        <>
          {coords && (
            <View style={styles.coordsBox}>
              <Text style={styles.coordsText}>
                Lat: {coords.latitude.toFixed(6)}  |  Long: {coords.longitude.toFixed(6)}
              </Text>
              <Text style={styles.coordsText}>
                Altitude: {coords.altitude ? `${coords.altitude.toFixed(1)} m` : 'N/D'}
              </Text>
            </View>
          )}

          <Campo
            label="Rua"
            valor={endereco.rua}
            onChangeText={(v) => setEndereco({ ...endereco, rua: v })}
          />
          <Campo
            label="Número (aproximado)"
            valor={endereco.numero}
            onChangeText={(v) => setEndereco({ ...endereco, numero: v })}
          />
          <Campo
            label="Bairro"
            valor={endereco.bairro}
            onChangeText={(v) => setEndereco({ ...endereco, bairro: v })}
          />
          <Campo
            label="CEP"
            valor={endereco.cep}
            onChangeText={(v) => setEndereco({ ...endereco, cep: v })}
          />
          <Campo
            label="Cidade"
            valor={endereco.cidade}
            onChangeText={(v) => setEndereco({ ...endereco, cidade: v })}
          />
          <Campo
            label="Estado"
            valor={endereco.estado}
            onChangeText={(v) => setEndereco({ ...endereco, estado: v })}
          />
        </>
      )}

      <View style={styles.botaoContainer}>
        <Button title="Atualizar Localização" onPress={buscarEndereco} />
      </View>
    </ScrollView>
  );
}

// Componente reutilizável: LABEL + TEXTINPUT
function Campo({ label, valor, onChangeText }) {
  return (
    <View style={styles.campoContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={valor}
        onChangeText={onChangeText}
        placeholder="Não informado"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#f5f5f5',
    flexGrow: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#333',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#222',
  },
  erro: {
    color: '#c0392b',
    fontSize: 16,
    marginBottom: 20,
  },
  coordsBox: {
    backgroundColor: '#e8f0fe',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  coordsText: {
    fontSize: 13,
    color: '#333',
  },
  campoContainer: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    color: '#444',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111',
  },
  botaoContainer: {
    marginTop: 10,
    marginBottom: 40,
  },
});