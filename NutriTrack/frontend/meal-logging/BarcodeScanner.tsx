import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';

interface BarcodeScannerProps {
  onBarcodeScanned: (barcode: string) => void;
  onCancel: () => void;
}

export function BarcodeScanner({ onBarcodeScanned, onCancel }: BarcodeScannerProps) {
  const [manualEntry, setManualEntry] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const handleRequestPermission = async () => {
    const { granted } = await requestPermission();
    if (granted) {
      setScanning(true);
      setScanned(false);
    } else {
      Alert.alert('Permission needed', 'Camera permission is required to scan barcodes');
    }
  };

  const handleBarCodeScanned = ({ data }: { type: string; data: string }) => {
    if (!scanned) {
      setScanned(true);
      setScanning(false);
      onBarcodeScanned(data);
    }
  };

  const handleManualSubmit = () => {
    if (barcodeInput.length >= 8) {
      onBarcodeScanned(barcodeInput);
    }
  };

  if (scanning) {
    return (
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>Scan Barcode</Text>
          <TouchableOpacity 
            onPress={() => {
              setScanning(false);
              setScanned(false);
            }} 
            style={styles.closeButton}
          >
            <Ionicons name="close" size={20} color="#000" />
          </TouchableOpacity>
        </View>
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            autofocus="on"
            enableTorch={false}
            barcodeScannerSettings={{
              barcodeTypes: [
                'ean13',
                'ean8',
                'upc_a',
                'upc_e',
                'code128',
                'code39',
                'qr',
              ],
            }}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          />
          <View style={styles.scannerOverlay}>
            <View style={styles.scannerFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <Text style={styles.scannerText}>Position barcode within frame</Text>
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.title}>Scan Barcode</Text>
        <TouchableOpacity onPress={onCancel} style={styles.closeButton}>
          <Ionicons name="close" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      {!manualEntry ? (
        <View style={styles.content}>
          <View style={styles.scannerFrame}>
            <View style={styles.scannerInner}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              
              <View style={styles.scannerIcon}>
                <Ionicons name="scan-outline" size={48} color="#9CA3AF" />
              </View>
            </View>
            
            <View style={styles.helpTextContainer}>
              <Text style={styles.helpText}>Position barcode within frame</Text>
            </View>
          </View>

          <Button onPress={handleRequestPermission}>
            <View style={styles.buttonContent}>
              <Ionicons name="scan-outline" size={16} color="#FFF" />
              <Text style={styles.buttonTextWhite}>Use Camera to Scan</Text>
            </View>
          </Button>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button variant="outline" onPress={() => setManualEntry(true)}>
            <View style={styles.buttonContent}>
              <Ionicons name="keyboard-outline" size={16} color="#000" />
              <Text style={styles.buttonTextBlack}>Enter Barcode Manually</Text>
            </View>
          </Button>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Enter barcode number</Text>
            <Input
              placeholder="e.g., 012345678901"
              value={barcodeInput}
              onChangeText={(text) => setBarcodeInput(text.replace(/\D/g, ''))}
              keyboardType="numeric"
              maxLength={13}
              autoFocus
            />
            <Text style={styles.hint}>
              Usually found below the barcode (8-13 digits)
            </Text>
          </View>
          
          <View style={styles.actionButtons}>
            <View style={styles.flex1}>
              <Button 
                variant="outline"
                onPress={() => {
                  setManualEntry(false);
                  setBarcodeInput('');
                }}
              >
                Back
              </Button>
            </View>
            <View style={styles.flex1}>
              <Button 
                onPress={handleManualSubmit}
                disabled={barcodeInput.length < 8}
              >
                Look Up
              </Button>
            </View>
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeButton: {
    padding: 8,
  },
  content: {
    gap: 16,
  },
  cameraContainer: {
    position: 'relative',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    minHeight: 300,
  },
  camera: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerFrame: {
    width: '70%',
    aspectRatio: 1,
    position: 'relative',
  },
  scannerText: {
    position: 'absolute',
    bottom: 40,
    fontSize: 14,
    color: '#FFF',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  scannerInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#000',
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: '#000',
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: '#000',
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: '#000',
  },
  scannerIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpTextContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  helpText: {
    fontSize: 12,
    color: '#6B7280',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  buttonTextWhite: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextBlack: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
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
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: '#6B7280',
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
});