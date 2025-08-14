import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Platform,
} from 'react-native';
import {
  Text,
  Appbar,
  Surface,
  Button,
  Divider,
  FAB,
  Searchbar,
  Chip,
  Portal,
  Modal,
  IconButton,
  ActivityIndicator,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

const MedicalRecordsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Mock medical records data
  const [records, setRecords] = useState([
    {
      id: '1',
      title: 'Blood Test Results',
      type: 'lab',
      date: '2023-10-15',
      doctor: 'Dr. John Smith',
      hospital: 'City General Hospital',
      fileType: 'pdf',
      fileSize: '1.2 MB',
      thumbnail: 'https://via.placeholder.com/100',
      url: 'https://example.com/bloodtest.pdf',
      shared: true,
      notes: 'Complete blood count and lipid profile. Cholesterol levels slightly elevated.',
    },
    {
      id: '2',
      title: 'Chest X-Ray',
      type: 'imaging',
      date: '2023-09-22',
      doctor: 'Dr. Sarah Johnson',
      hospital: 'Medical Imaging Center',
      fileType: 'jpg',
      fileSize: '3.5 MB',
      thumbnail: 'https://via.placeholder.com/100',
      url: 'https://example.com/xray.jpg',
      shared: true,
      notes: 'No significant findings. Lungs clear.',
    },
    {
      id: '3',
      title: 'Prescription - Antibiotics',
      type: 'prescription',
      date: '2023-11-05',
      doctor: 'Dr. Michael Brown',
      hospital: 'Community Health Clinic',
      fileType: 'pdf',
      fileSize: '0.8 MB',
      thumbnail: 'https://via.placeholder.com/100',
      url: 'https://example.com/prescription.pdf',
      shared: false,
      notes: 'Amoxicillin 500mg, 3 times daily for 7 days for respiratory infection.',
    },
    {
      id: '4',
      title: 'Allergy Test Results',
      type: 'lab',
      date: '2023-08-10',
      doctor: 'Dr. Emily Wilson',
      hospital: 'Allergy & Immunology Center',
      fileType: 'pdf',
      fileSize: '1.5 MB',
      thumbnail: 'https://via.placeholder.com/100',
      url: 'https://example.com/allergytest.pdf',
      shared: true,
      notes: 'Positive for pollen and dust mites. Negative for food allergies.',
    },
    {
      id: '5',
      title: 'ECG Report',
      type: 'imaging',
      date: '2023-07-18',
      doctor: 'Dr. John Smith',
      hospital: 'City General Hospital',
      fileType: 'pdf',
      fileSize: '2.1 MB',
      thumbnail: 'https://via.placeholder.com/100',
      url: 'https://example.com/ecg.pdf',
      shared: false,
      notes: 'Normal sinus rhythm. No significant abnormalities detected.',
    },
  ]);

  useEffect(() => {
    // Request permissions for camera and media library
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          alert('Sorry, we need camera roll permissions to upload images!');
        }
      }
    })();
  }, []);

  const filteredRecords = records.filter(record => {
    // Apply search filter
    const matchesSearch = record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.hospital.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Apply category filter
    const matchesFilter = selectedFilter === 'all' || record.type === selectedFilter;
    
    return matchesSearch && matchesFilter;
  });

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      
      if (result.type === 'success') {
        simulateUpload(result);
      }
    } catch (err) {
      console.log('Document picking error:', err);
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      
      if (!result.canceled) {
        simulateUpload({
          name: result.assets[0].uri.split('/').pop(),
          uri: result.assets[0].uri,
          size: await FileSystem.getInfoAsync(result.assets[0].uri).then(info => info.size),
          type: 'image/jpeg',
        });
      }
    } catch (err) {
      console.log('Image picking error:', err);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        alert('Sorry, we need camera permissions to take photos!');
        return;
      }
      
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      
      if (!result.canceled) {
        simulateUpload({
          name: result.assets[0].uri.split('/').pop(),
          uri: result.assets[0].uri,
          size: await FileSystem.getInfoAsync(result.assets[0].uri).then(info => info.size),
          type: 'image/jpeg',
        });
      }
    } catch (err) {
      console.log('Camera error:', err);
    }
  };

  const simulateUpload = (file) => {
    setLoading(true);
    setUploadProgress(0);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
    
    // Simulate upload completion
    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      
      // Add the new record to the list
      const newRecord = {
        id: (records.length + 1).toString(),
        title: file.name || 'New Medical Record',
        type: file.type?.includes('image') ? 'imaging' : 'document',
        date: new Date().toISOString().split('T')[0],
        doctor: '',
        hospital: '',
        fileType: file.name?.split('.').pop() || 'pdf',
        fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        thumbnail: file.type?.includes('image') ? file.uri : 'https://via.placeholder.com/100',
        url: file.uri,
        shared: false,
        notes: '',
      };
      
      setRecords([newRecord, ...records]);
      setLoading(false);
      setShowUploadModal(false);
      
      // Show the record details modal for the new record
      setSelectedRecord(newRecord);
      setShowRecordModal(true);
    }, 3000);
  };

  const handleDeleteRecord = (id) => {
    setRecords(records.filter(record => record.id !== id));
    setShowRecordModal(false);
  };

  const handleShareRecord = (id) => {
    setRecords(records.map(record => {
      if (record.id === id) {
        return { ...record, shared: !record.shared };
      }
      return record;
    }));
  };

  const renderRecordItem = ({ item }) => (
    <TouchableOpacity
      style={styles.recordItem}
      onPress={() => {
        setSelectedRecord(item);
        setShowRecordModal(true);
      }}
    >
      <Surface style={styles.recordCard}>
        <View style={styles.recordHeader}>
          <View style={styles.recordTypeContainer}>
            <Chip
              mode="outlined"
              style={[
                styles.recordTypeChip,
                {
                  backgroundColor: 
                    item.type === 'lab' ? '#E3F2FD' :
                    item.type === 'imaging' ? '#FFF3E0' :
                    item.type === 'prescription' ? '#E8F5E9' : '#F5F5F5',
                  borderColor: 
                    item.type === 'lab' ? '#2196F3' :
                    item.type === 'imaging' ? '#FF9800' :
                    item.type === 'prescription' ? '#4CAF50' : '#9E9E9E',
                }
              ]}
              textStyle={{
                color: 
                  item.type === 'lab' ? '#2196F3' :
                  item.type === 'imaging' ? '#FF9800' :
                  item.type === 'prescription' ? '#4CAF50' : '#9E9E9E',
              }}
            >
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Chip>
            
            {item.shared && (
              <Ionicons
                name="share-social"
                size={16}
                color="#4CAF50"
                style={styles.sharedIcon}
              />
            )}
          </View>
          
          <Text style={styles.recordDate}>{item.date}</Text>
        </View>
        
        <View style={styles.recordContent}>
          <View style={styles.thumbnailContainer}>
            {item.fileType === 'jpg' || item.fileType === 'png' || item.fileType === 'jpeg' ? (
              <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
            ) : (
              <View style={[styles.fileThumbnail, { backgroundColor: '#F5F5F5' }]}>
                <Ionicons
                  name={item.fileType === 'pdf' ? 'document-text' : 'document'}
                  size={24}
                  color="#757575"
                />
                <Text style={styles.fileTypeText}>{item.fileType.toUpperCase()}</Text>
              </View>
            )}
          </View>
          
          <View style={styles.recordDetails}>
            <Text style={styles.recordTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.recordDoctor} numberOfLines={1}>
              {item.doctor}
            </Text>
            <Text style={styles.recordHospital} numberOfLines={1}>
              {item.hospital}
            </Text>
          </View>
        </View>
        
        <View style={styles.recordFooter}>
          <Text style={styles.fileSize}>{item.fileSize}</Text>
          <Ionicons name="chevron-forward" size={16} color="#757575" />
        </View>
      </Surface>
    </TouchableOpacity>
  );

  const renderFilterChips = () => {
    const filters = [
      { id: 'all', label: 'All' },
      { id: 'lab', label: 'Lab Tests' },
      { id: 'imaging', label: 'Imaging' },
      { id: 'prescription', label: 'Prescriptions' },
      { id: 'document', label: 'Documents' },
    ];
    
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
      >
        {filters.map(filter => (
          <Chip
            key={filter.id}
            selected={selectedFilter === filter.id}
            onPress={() => setSelectedFilter(filter.id)}
            style={styles.filterChip}
            selectedColor={colors.primary}
            mode={selectedFilter === filter.id ? 'flat' : 'outlined'}
          >
            {filter.label}
          </Chip>
        ))}
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Appbar.Header>
          <Appbar.BackAction onPress={() => navigation.goBack()} />
          <Appbar.Content title="Medical Records" />
          <Appbar.Action icon="dots-vertical" onPress={() => {}} />
        </Appbar.Header>
        
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="Search records"
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={styles.searchbar}
            iconColor={colors.primary}
          />
        </View>
        
        {renderFilterChips()}
        
        {filteredRecords.length > 0 ? (
          <FlatList
            data={filteredRecords}
            renderItem={renderRecordItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.recordsList}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#BDBDBD" />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No records match your search' : 'No medical records found'}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery
                ? 'Try a different search term or filter'
                : 'Upload your medical records to keep them organized'}
            </Text>
          </View>
        )}
        
        <FAB
          style={[styles.fab, { backgroundColor: colors.primary }]}
          icon="plus"
          onPress={() => setShowUploadModal(true)}
          color="white"
        />
        
        {/* Upload Modal */}
        <Portal>
          <Modal
            visible={showUploadModal}
            onDismiss={() => setShowUploadModal(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Medical Record</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowUploadModal(false)}
              />
            </View>
            
            <Divider />
            
            {loading ? (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.uploadingText}>Uploading... {uploadProgress}%</Text>
                <View style={styles.progressBarContainer}>
                  <View
                    style={[
                      styles.progressBar,
                      { width: `${uploadProgress}%`, backgroundColor: colors.primary },
                    ]}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.uploadOptionsContainer}>
                <TouchableOpacity
                  style={styles.uploadOption}
                  onPress={handlePickDocument}
                >
                  <View style={[styles.uploadIconContainer, { backgroundColor: '#E3F2FD' }]}>
                    <Ionicons name="document-text" size={32} color="#2196F3" />
                  </View>
                  <Text style={styles.uploadOptionTitle}>Document</Text>
                  <Text style={styles.uploadOptionSubtitle}>PDF, DOC, TXT</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.uploadOption}
                  onPress={handlePickImage}
                >
                  <View style={[styles.uploadIconContainer, { backgroundColor: '#FFF3E0' }]}>
                    <Ionicons name="images" size={32} color="#FF9800" />
                  </View>
                  <Text style={styles.uploadOptionTitle}>Gallery</Text>
                  <Text style={styles.uploadOptionSubtitle}>JPG, PNG</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.uploadOption}
                  onPress={handleTakePhoto}
                >
                  <View style={[styles.uploadIconContainer, { backgroundColor: '#E8F5E9' }]}>
                    <Ionicons name="camera" size={32} color="#4CAF50" />
                  </View>
                  <Text style={styles.uploadOptionTitle}>Camera</Text>
                  <Text style={styles.uploadOptionSubtitle}>Take a photo</Text>
                </TouchableOpacity>
              </View>
            )}
          </Modal>
        </Portal>
        
        {/* Record Details Modal */}
        <Portal>
          <Modal
            visible={showRecordModal && selectedRecord !== null}
            onDismiss={() => setShowRecordModal(false)}
            contentContainerStyle={styles.recordModalContainer}
          >
            {selectedRecord && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Record Details</Text>
                  <IconButton
                    icon="close"
                    size={24}
                    onPress={() => setShowRecordModal(false)}
                  />
                </View>
                
                <Divider />
                
                <ScrollView style={styles.recordModalContent}>
                  <View style={styles.recordModalHeader}>
                    <Chip
                      mode="outlined"
                      style={[
                        styles.recordTypeChip,
                        {
                          backgroundColor: 
                            selectedRecord.type === 'lab' ? '#E3F2FD' :
                            selectedRecord.type === 'imaging' ? '#FFF3E0' :
                            selectedRecord.type === 'prescription' ? '#E8F5E9' : '#F5F5F5',
                          borderColor: 
                            selectedRecord.type === 'lab' ? '#2196F3' :
                            selectedRecord.type === 'imaging' ? '#FF9800' :
                            selectedRecord.type === 'prescription' ? '#4CAF50' : '#9E9E9E',
                        }
                      ]}
                      textStyle={{
                        color: 
                          selectedRecord.type === 'lab' ? '#2196F3' :
                          selectedRecord.type === 'imaging' ? '#FF9800' :
                          selectedRecord.type === 'prescription' ? '#4CAF50' : '#9E9E9E',
                      }}
                    >
                      {selectedRecord.type.charAt(0).toUpperCase() + selectedRecord.type.slice(1)}
                    </Chip>
                    
                    <Text style={styles.recordModalDate}>{selectedRecord.date}</Text>
                  </View>
                  
                  <Text style={styles.recordModalTitle}>{selectedRecord.title}</Text>
                  
                  <View style={styles.recordModalPreview}>
                    {selectedRecord.fileType === 'jpg' || selectedRecord.fileType === 'png' || selectedRecord.fileType === 'jpeg' ? (
                      <Image
                        source={{ uri: selectedRecord.thumbnail }}
                        style={styles.recordModalImage}
                        resizeMode="contain"
                      />
                    ) : (
                      <View style={styles.recordModalDocument}>
                        <Ionicons
                          name={selectedRecord.fileType === 'pdf' ? 'document-text' : 'document'}
                          size={64}
                          color="#757575"
                        />
                        <Text style={styles.recordModalFileType}>
                          {selectedRecord.fileType.toUpperCase()}
                        </Text>
                        <Text style={styles.recordModalFileSize}>
                          {selectedRecord.fileSize}
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.recordModalInfo}>
                    <View style={styles.recordModalInfoItem}>
                      <Text style={styles.recordModalInfoLabel}>Doctor</Text>
                      <Text style={styles.recordModalInfoValue}>
                        {selectedRecord.doctor || 'Not specified'}
                      </Text>
                    </View>
                    
                    <View style={styles.recordModalInfoItem}>
                      <Text style={styles.recordModalInfoLabel}>Hospital/Clinic</Text>
                      <Text style={styles.recordModalInfoValue}>
                        {selectedRecord.hospital || 'Not specified'}
                      </Text>
                    </View>
                    
                    <View style={styles.recordModalInfoItem}>
                      <Text style={styles.recordModalInfoLabel}>Notes</Text>
                      <Text style={styles.recordModalInfoValue}>
                        {selectedRecord.notes || 'No notes available'}
                      </Text>
                    </View>
                  </View>
                </ScrollView>
                
                <Divider />
                
                <View style={styles.recordModalActions}>
                  <Button
                    mode="outlined"
                    onPress={() => handleDeleteRecord(selectedRecord.id)}
                    icon="delete"
                    style={styles.recordModalButton}
                    color="#F44336"
                  >
                    Delete
                  </Button>
                  
                  <Button
                    mode="outlined"
                    onPress={() => handleShareRecord(selectedRecord.id)}
                    icon={selectedRecord.shared ? 'share-off' : 'share'}
                    style={styles.recordModalButton}
                  >
                    {selectedRecord.shared ? 'Unshare' : 'Share'}
                  </Button>
                  
                  <Button
                    mode="contained"
                    onPress={() => setShowRecordModal(false)}
                    style={styles.recordModalButton}
                  >
                    Close
                  </Button>
                </View>
              </>
            )}
          </Modal>
        </Portal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  searchbar: {
    elevation: 2,
    borderRadius: 8,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  recordsList: {
    padding: 16,
    paddingTop: 0,
  },
  recordItem: {
    marginBottom: 16,
  },
  recordCard: {
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    paddingBottom: 8,
  },
  recordTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordTypeChip: {
    height: 24,
  },
  sharedIcon: {
    marginLeft: 8,
  },
  recordDate: {
    fontSize: 12,
    color: '#757575',
  },
  recordContent: {
    flexDirection: 'row',
    padding: 12,
    paddingTop: 0,
  },
  thumbnailContainer: {
    marginRight: 12,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 4,
  },
  fileThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileTypeText: {
    fontSize: 10,
    marginTop: 4,
    color: '#757575',
  },
  recordDetails: {
    flex: 1,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  recordDoctor: {
    fontSize: 14,
    color: '#616161',
  },
  recordHospital: {
    fontSize: 12,
    color: '#757575',
  },
  recordFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    paddingTop: 0,
    paddingBottom: 12,
  },
  fileSize: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  uploadOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 24,
    paddingBottom: 32,
  },
  uploadOption: {
    alignItems: 'center',
    width: '30%',
  },
  uploadIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  uploadOptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  uploadOptionSubtitle: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
  },
  uploadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  uploadingText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 16,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
  },
  recordModalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    maxHeight: '80%',
    elevation: 5,
  },
  recordModalContent: {
    padding: 16,
  },
  recordModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recordModalDate: {
    fontSize: 14,
    color: '#757575',
  },
  recordModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  recordModalPreview: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  recordModalImage: {
    width: '100%',
    height: 200,
    borderRadius: 4,
  },
  recordModalDocument: {
    alignItems: 'center',
    padding: 24,
  },
  recordModalFileType: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 8,
  },
  recordModalFileSize: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
  },
  recordModalInfo: {
    marginTop: 8,
  },
  recordModalInfoItem: {
    marginBottom: 16,
  },
  recordModalInfoLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 4,
  },
  recordModalInfoValue: {
    fontSize: 16,
  },
  recordModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
  },
  recordModalButton: {
    marginLeft: 8,
  },
});

export default MedicalRecordsScreen;