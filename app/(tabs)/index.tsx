import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, TextInput, TouchableOpacity } from 'react-native';

export default function HomeScreen() {
  const API_URL = "http://10.100.20.46:3000"
  const [devices, setDevices] = useState([
    { id: "0", name: "Teste", status: false }
  ]);
  const [editingId, setEditingId] = useState("");
  const [editingName, setEditingName] = useState("");
  const [message, setMessage] = useState("");

  async function toggleDevice(id: string, currentStatus: boolean) {
    const newStatus = !currentStatus;

    // Atualiza visual imediatamente (UI mais rápida)
    setDevices(prev =>
      prev.map(item =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );

    // Envia comando para API
    try {
      const res = await fetch(`${API_URL}/devices/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();   // <= AQUI você pega a message

      setMessage(data.message);
    } catch (error) {
      console.log("Erro ao atualizar device:", error);
    }
  }

  async function salvarNome(id) {
    const response = await fetch(`${API_URL}/devices/${id}/name`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingName })
    });

    const data = await response.json();

    setDevices(devices.map(d =>
      d.id === id ? { ...d, name: editingName } : d
    ));

    setEditingId("");
    setMessage(data.message);
  }

  useEffect(() => {
    async function load() {
      const res = await fetch(`${API_URL}/devices`);
      const data = await res.json();
      setDevices(data);
    }
  
    load();
  }, []);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/logo.jpg')}
          style={styles.reactLogo}
        />
      }
    > 
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">IOThings</ThemedText>
        <ThemedText style={styles.message}>{message}</ThemedText>
        {devices?.map(item => (
          <ThemedView key={item.id} style={styles.item}>
            {editingId === item.id ? (
                <TextInput
                  value={editingName}
                  style={styles.input}
                  onChangeText={setEditingName}
                  autoFocus
                />
              ) : (
            <ThemedText>{item.name}</ThemedText>
          )}

            <ThemedView style={{ flexDirection: 'row', alignItems: 'center'}}>
              <Switch
                value={item.status}
                onValueChange={() => toggleDevice(item.id, item.status)}
                trackColor={{ false: "#767577", true: "#3491c7" }}
                thumbColor={item.status ? "#fff" : "#f4f3f4"}
                ios_backgroundColor="#3e3e3e"
              />
              

              {editingId === item.id ? 
              <TouchableOpacity
                  onPress={() => salvarNome(editingId)}
                >
                  <IconSymbol style={{marginLeft: 30}} size={20} name="check.fill" color={"#fff"} />
                </TouchableOpacity>
               : (
                <TouchableOpacity
                onPress={() => {
                  setEditingId(item.id);
                  setEditingName(item.name);
                }}
              >
            <IconSymbol style={{marginLeft: 30}} size={20} name="edit.fill" color={"#fff"} />
          </TouchableOpacity>
          )}
            </ThemedView>
          </ThemedView> 
        ))}
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'column',
    gap: 8,
  },
  reactLogo: {
    height: '100%',
    resizeMode: 'cover'
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: 0,
    marginTop: 30
  },
  itemTitle: {
    fontSize: 18
  },
  message: {
    color: '#21eb64dc'
  },
  input: {
    fontSize: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#fff',
    padding: 2,
    width: 160,
    color: '#fff'
  },
});
