import { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';

interface CameraCaptureProps {
  onImageCaptured: (imageUri: string) => void;
  onBarcodeMode?: () => void;
  onCancel?: () => void;
}

export function CameraCapture({ onImageCaptured, onBarcodeMode, onCancel }: CameraCaptureProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required to take photos');
      return false;
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPreview(result.assets[0].uri);
    }
  };

  const handleUploadImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPreview(result.assets[0].uri);
    }
  };

  const handleConfirm = () => {
    if (preview) {
      onImageCaptured(preview);
      setPreview(null);
    }
  };

  const handleReset = () => {
    setPreview(null);
  };

  return (
    <Card>
      {!preview ? (
        <>
          <View style={styles.captureArea}>
            <Ionicons name="camera" size={64} color="#9CA3AF" />
            <Text style={styles.captureText}>Capture your meal</Text>
            <Button onPress={handleTakePhoto}>
              <View style={styles.buttonContent}>
                <Ionicons name="camera" size={16} color="#FFF" />
                <Text style={styles.buttonText}>Take Photo</Text>
              </View>
            </Button>
          </View>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.buttonGroup}>
            <Button variant="outline" onPress={handleUploadImage}>
              <View style={styles.buttonContent}>
                <Ionicons name="cloud-upload-outline" size={16} color="#000" />
                <Text style={styles.outlineButtonText}>Upload Image</Text>
              </View>
            </Button>

            {onBarcodeMode && (
              <Button variant="outline" onPress={onBarcodeMode}>
                <View style={styles.buttonContent}>
                  <Ionicons name="scan-outline" size={16} color="#000" />
                  <Text style={styles.outlineButtonText}>Scan Barcode</Text>
                </View>
              </Button>
            )}
          </View>
        </>
      ) : (
        <View style={styles.previewContainer}>
          <View style={styles.imageContainer}>
            <Image source={{ uri: preview }} style={styles.previewImage} />
            <TouchableOpacity style={styles.closeButton} onPress={handleReset}>
              <Ionicons name="close" size={16} color="#000" />
            </TouchableOpacity>
          </View>
          <View style={styles.actionButtons}>
            <View style={styles.flex1}>
              <Button variant="outline" onPress={onCancel}>
                Cancel
              </Button>
            </View>
            <View style={styles.flex1}>
              <Button onPress={handleConfirm}>
                Analyze Meal
              </Button>
            </View>
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  captureArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
  },
  captureText: {
    color: '#6B7280',
    marginVertical: 16,
    fontSize: 16,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  outlineButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 8,
    color: '#6B7280',
    fontSize: 14,
  },
  buttonGroup: {
    gap: 12,
  },
  previewContainer: {
    gap: 16,
  },
  imageContainer: {
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 256,
    borderRadius: 12,
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 8,
    borderRadius: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
});