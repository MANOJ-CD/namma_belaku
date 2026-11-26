import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors } from '../theme/colors';
import { Flame, LogOut, Database, ShieldAlert } from 'lucide-react-native';

interface HeaderProps {
  userName?: string | null;
  userEmail?: string | null;
  userAvatar?: string | null;
  onSignOut: () => void;
  onOpenSqlModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userName,
  userEmail,
  userAvatar,
  onSignOut,
  onOpenSqlModal,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandContainer}>
          <View style={styles.iconCircle}>
            <Flame size={24} color="#FFF" />
          </View>
          <View>
            <View style={styles.titleRow}>
              <Text style={styles.brandTitle}>ನಮ್ಮ ಬೆಳಕು</Text>
              <View style={styles.badgeGov}>
                <Text style={styles.badgeGovText}>BESCOM • BBMP</Text>
              </View>
            </View>
            <Text style={styles.brandSubtitle}>Namma Belaku • Streetlight Reporter</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={onOpenSqlModal}
            accessibilityLabel="Supabase SQL Schema"
            activeOpacity={0.7}
          >
            <Database size={18} color={Colors.blue600} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBtn}
            onPress={onSignOut}
            accessibilityLabel="Sign Out"
            activeOpacity={0.7}
          >
            <LogOut size={18} color={Colors.slate600} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.citizenBar}>
        <View style={styles.userProfile}>
          {userAvatar ? (
            <Image source={{ uri: userAvatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarText}>
                {(userName || userEmail || 'Citizen')[0].toUpperCase()}
              </Text>
            </View>
          )}
          <View style={styles.userInfo}>
            <Text style={styles.userNameText} numberOfLines={1}>
              {userName || 'Citizen Reporter'}
            </Text>
            <Text style={styles.userWardText} numberOfLines={1}>
              {userEmail ? `${userEmail} • Ward 112` : 'Ward 112, Bengaluru'}
            </Text>
          </View>
        </View>

        <View style={styles.liveIndicator}>
          <View style={styles.pulseDot} />
          <Text style={styles.liveText}>Clerk & Supabase Active</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.slate200,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.amber500,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.amber500,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.slate900,
    letterSpacing: -0.3,
  },
  badgeGov: {
    backgroundColor: Colors.blue50,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.blue200,
  },
  badgeGovText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.blue700,
  },
  brandSubtitle: {
    fontSize: 12,
    color: Colors.slate500,
    fontWeight: '500',
    marginTop: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.slate100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  citizenBar: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  avatarFallback: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.amber100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.amber500,
  },
  avatarText: {
    color: Colors.amber700,
    fontWeight: '700',
    fontSize: 15,
  },
  userInfo: {
    flex: 1,
  },
  userNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.slate800,
  },
  userWardText: {
    fontSize: 11,
    color: Colors.slate500,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.emerald50,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.emerald200,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.emerald500,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.emerald700,
  },
});
