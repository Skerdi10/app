import React, { useState } from 'react';
import { View, Text, Image, ActivityIndicator, StyleSheet, ScrollView, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function App() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImagePick = async (fromCamera) => {
    let permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      return Alert.alert("Permission denied");
    }

    let picked = fromCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });

    if (!picked.cancelled) {
      setImage(picked.uri);
      setResult(null);

      if (fromCamera) {
        simulateBottleAnalysis();
      } else {
        simulateTrashBagAnalysis();
      }
    }
  };

  const simulateBottleAnalysis = () => {
    setLoading(true);
    setTimeout(() => {
      setResult({
        type: 'bottle',
        recyclable: true,
        label: 'Water Bottle',
        reuse: [
          '3D printing material',
          'Thermal insulation',
          'Crafts and DIY projects'
        ]
      });
      setLoading(false);
    }, 1500);
  };

  const simulateTrashBagAnalysis = () => {
    setLoading(true);
    setTimeout(() => {
      setResult({
        type: 'trashbag',
        recyclable: true,
        label: 'Trash Bag',
        info: [
          'Plastic bags should be disposed of separately.',
          'Check for recycling centers that accept plastic bags.',
          'You can also reuse plastic bags for storage.'
        ]
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>♻ Recycle Scanner ♻</Text>

      {image && <Image source={{ uri: image }} style={styles.image} />}

      <View style={{ flexDirection: 'row', marginTop: 20 }}>
        <Text style={styles.button} onPress={() => handleImagePick(true)}>
          Take Photo
        </Text>
        <Text style={[styles.button, { marginLeft: 10 }]} onPress={() => handleImagePick(false)}>
          Upload Photo
        </Text>
      </View>

      {loading && <ActivityIndicator size="large" color="#6a0dad" style={{ marginTop: 20 }} />}

      {result && result.type === 'bottle' && (
        <View style={{ marginTop: 20, alignItems: 'center' }}>
          <Text style={styles.resultText}>
            {result.recyclable ? "♻ Recyclable" : "❌ Not Recyclable"}
          </Text>
          <Text style={{ marginTop: 10, fontSize: 16 }}>Label: {result.label}</Text>
          <Text style={{ marginTop: 10, fontSize: 16 }}>Reuse Ideas:</Text>
          {result.reuse.map((item, idx) => <Text key={idx}>• {item}</Text>)}
        </View>
      )}

      {result && result.type === 'trashbag' && (
        <View style={{ marginTop: 20, alignItems: 'center' }}>
          <Text style={styles.resultText}>
            {result.recyclable ? "♻ Recyclable" : "❌ Not Recyclable"}
          </Text>
          <Text style={{ marginTop: 10, fontSize: 16 }}>Label: {result.label}</Text>
          <Text style={{ marginTop: 10, fontSize: 16 }}>Recycle Information:</Text>
          {result.info.map((item, idx) => <Text key={idx}>• {item}</Text>)}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FDE8F2', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#6a0dad', marginBottom: 20 },
  image: { width: 300, height: 300, borderRadius: 15, marginVertical: 20, borderWidth: 3, borderColor: '#FF6F61' },
  resultText: { fontSize: 24, fontWeight: 'bold', color: '#FF6F61' },
  button: { fontSize: 18, color: '#FFA500', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#6a0dad' }
});
