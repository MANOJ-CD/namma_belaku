import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { AppRelease, downloadAndInstallApk } from '../services/updateService';
import { Colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import {
  Sparkles,
  DownloadCloud,
  CheckCircle2,
  X,
  AlertCircle,
} from 'lucide-react-native';

interface UpdateModalProps {
  visible: boolean;
  release: AppRelease | null;
  onDismiss: () => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  visible,
  release,
  onDismiss,
}) => {
  const { isDark } = useTheme();
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0); // 0 to 1
  const [downloadBytesText, setDownloadBytesText] = useState('0 MB / 82 MB');
  const [statusText, setStatusText] = useState('');

  if (!visible || !release) return null;

  const handleUpdate = async () => {
    if (!release.apk_url) {
      Alert.alert('Update Notice', 'Download package is currently unavailable.');
      return;
    }

    setIsDownloading(true);
    setDownloadProgress(0.05);
    setStatusText('Connecting to update server...');

    try {
      const result = await downloadAndInstallApk(
        release.apk_url,
        (ratio, writtenBytes, totalBytes) => {
          setDownloadProgress(ratio);
          const writtenMB = (writtenBytes / (1024 * 1024)).toFixed(1);
          const totalMB = totalBytes > 0 ? (totalBytes / (1024 * 1024)).toFixed(1) : '82.2';
          setDownloadBytesText(`${writtenMB} MB / ${totalMB} MB`);
          setStatusText(`Downloading: ${Math.round(ratio * 100)}%`);
        }
      );

      if (result.success) {
        setStatusText('Launching installer...');
        Alert.alert(
          'Update Downloaded',
          `Namma Belaku v${release.version} has been downloaded.\n\nAndroid Package Installer is opening now. Tap "Update" on the system dialog to apply and restart.`,
          [
            {
              text: 'OK',
              onPress: () => {
                setIsDownloading(false);
                onDismiss();
              },
            },
          ]
        );
      } else {
        Alert.alert('Installation Note', result.error || 'Could not launch package installer.');
        setIsDownloading(false);
      }
    } catch (err: any) {
      console.warn('[UpdateModal] Install error:', err);
      Alert.alert('Update Notice', err?.message || 'Could not download update.');
      setIsDownloading(false);
    }
  };

  const percentInt = Math.min(100, Math.max(0, Math.round(downloadProgress * 100)));

  const notesList = release.release_notes
    ? release.release_notes.split('\n').filter((line) => line.trim().length > 0)
    : [
        '• 🤖 Gemini AI Vision 3.5 Engine: Instant civic verification & non-electrical object filtering',
        '• 🎯 Tactical 360° Rotating Radar with real-time hazard HUD',
        '• 🌙 Authentic night streetlight visuals and native splash screen',
        '• ⚡ Seamless in-app update installer & one-tap restart',
      ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.98)' : 'rgba(255, 255, 255, 0.98)',
              borderColor: isDark ? 'rgba(245, 158, 11, 0.45)' : 'rgba(245, 158, 11, 0.35)',
            },
          ]}
        >
          {/* Top Badge & Close Button */}
          <View style={styles.headerRow}>
            <View style={styles.badge}>
              <Sparkles size={14} color={Colors.amber500} />
              <Text style={styles.badgeText}>IN-APP UPDATE AVAILABLE</Text>
            </View>
            {!release.is_mandatory && !isDownloading && (
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={onDismiss}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={18} color={isDark ? '#94A3B8' : Colors.slate500} />
              </TouchableOpacity>
            )}
          </View>

          {/* Central Icon, Title & Target Version */}
          <View style={styles.iconCircle}>
            <DownloadCloud size={30} color={Colors.amber500} />
          </View>
          <Text style={[styles.title, { color: isDark ? '#FFFFFF' : Colors.slate900 }]}>
            {release.title || 'Namma Belaku Update'}
          </Text>
          <View style={styles.versionPill}>
            <Text style={styles.versionPillText}>
              Target: Version {release.version} (Build {release.version_code})
            </Text>
          </View>

          {/* Release Notes */}
          <View
            style={[
              styles.notesBox,
              { backgroundColor: isDark ? 'rgba(30, 41, 59, 0.65)' : Colors.slate100 },
            ]}
          >
            <Text style={[styles.notesHeader, { color: isDark ? '#E2E8F0' : Colors.slate700 }]}>
              What's New in this Update:
            </Text>
            <ScrollView style={{ maxHeight: 120 }} showsVerticalScrollIndicator={false}>
              {notesList.map((note, idx) => (
                <View key={idx} style={styles.noteItem}>
                  <CheckCircle2 size={13} color={Colors.emerald500} style={{ marginTop: 2 }} />
                  <Text style={[styles.noteText, { color: isDark ? '#CBD5E1' : Colors.slate600 }]}>
                    {note.replace(/^[•\-*]\s*/, '')}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>

          {/* In-App Download Progress Tracker */}
          {isDownloading && (
            <View style={styles.progressContainer}>
              <View style={styles.progressHeaderRow}>
                <Text style={[styles.progressStatusText, { color: isDark ? '#F8FAFC' : Colors.slate800 }]}>
                  {statusText || 'Downloading update in-app...'}
                </Text>
                <Text style={styles.progressPercentText}>{percentInt}%</Text>
              </View>

              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${Math.max(4, percentInt)}%` },
                  ]}
                />
              </View>

              <View style={styles.progressFooterRow}>
                <Text style={styles.progressBytesText}>{downloadBytesText}</Text>
                <Text style={styles.progressSubHint}>Direct In-App Download</Text>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.btnCol}>
            <TouchableOpacity
              style={[styles.updateBtn, isDownloading && styles.btnDisabled]}
              onPress={handleUpdate}
              activeOpacity={0.85}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <View style={styles.btnRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.updateBtnText}>Downloading ({percentInt}%)...</Text>
                </View>
              ) : (
                <View style={styles.btnRow}>
                  <DownloadCloud size={18} color="#FFFFFF" />
                  <Text style={styles.updateBtnText}>
                    Update & Restart Now (v{release.version})
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {!release.is_mandatory && !isDownloading && (
              <TouchableOpacity style={styles.laterBtn} onPress={onDismiss}>
                <Text style={[styles.laterBtnText, { color: isDark ? '#94A3B8' : Colors.slate500 }]}>
                  Remind Me Later (Continue Using App)
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1.5,
    borderTopColor: Colors.amber400,
    borderTopWidth: 3,
    shadowColor: Colors.amber500,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
    alignItems: 'center',
  },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.amber500,
    letterSpacing: 0.8,
  },
  closeBtn: {
    padding: 4,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  versionPill: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 5,
    marginBottom: 12,
  },
  versionPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.amber500,
  },
  notesBox: {
    width: '100%',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  notesHeader: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: 5,
  },
  noteText: {
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
  progressContainer: {
    width: '100%',
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressPercentText: {
    color: Colors.amber400,
    fontSize: 12,
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 7,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.amber500,
    borderRadius: 4,
  },
  progressFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  progressBytesText: {
    color: '#94A3B8',
    fontSize: 10,
  },
  progressSubHint: {
    color: Colors.amber400,
    fontSize: 10,
    fontWeight: '600',
  },
  btnCol: {
    width: '100%',
    gap: 8,
  },
  updateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.amber600,
    borderRadius: 12,
    paddingVertical: 13,
    shadowColor: Colors.amber600,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  btnDisabled: {
    opacity: 0.85,
    backgroundColor: '#B45309',
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  updateBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  laterBtn: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  laterBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
