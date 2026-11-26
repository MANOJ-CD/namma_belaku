import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Colors } from '../theme/colors';
import { useTheme } from '../theme/ThemeContext';
import { Issue, isIssueEscalated, getIssueAgeDays } from '../services/issuesService';
import {
  MapPin,
  Clock,
  Zap,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  HelpCircle,
  Hash,
  CheckCircle2,
} from 'lucide-react-native';

interface IssueCardProps {
  issue: Issue;
  onPress: () => void;
  onAccept?: () => void;
  onReopen?: () => void;
  showCitizenActions?: boolean;
}

export const IssueCard: React.FC<IssueCardProps> = ({
  issue,
  onPress,
  onAccept,
  onReopen,
  showCitizenActions = false,
}) => {
  const { isDark, colors } = useTheme();
  const isEscalated = isIssueEscalated(issue);
  const ageDays = getIssueAgeDays(issue.created_at);

  const getCategoryIcon = () => {
    switch (issue.category) {
      case 'Sparking Wire':
      case 'Exposed Wiring':
        return <Zap size={15} color={Colors.rose600} />;
      case 'Broken Pole':
        return <AlertTriangle size={15} color={Colors.amber600} />;
      case 'Streetlight Off':
      case 'Dim Light':
        return <Lightbulb size={15} color={Colors.amber600} />;
      case 'Transformer Hazard':
        return <ShieldAlert size={15} color={Colors.rose600} />;
      default:
        return <HelpCircle size={15} color={Colors.blue600} />;
    }
  };

  const getStatusBadge = () => {
    switch (issue.status) {
      case 'Resolved':
        return {
          bg: Colors.emerald50,
          border: Colors.emerald200,
          text: Colors.emerald700,
          label: 'Repaired & Safe (Closed)',
          dot: Colors.emerald500,
        };
      case 'Restored':
        return {
          bg: Colors.amber50,
          border: Colors.amber300,
          text: Colors.amber800,
          label: 'Restored (Awaiting Your Acceptance)',
          dot: Colors.amber600,
        };
      case 'In Progress':
        return {
          bg: Colors.blue50,
          border: Colors.blue200,
          text: Colors.blue700,
          label: 'Lineman En Route',
          dot: Colors.blue600,
        };
      default:
        return {
          bg: Colors.amber50,
          border: Colors.amber200,
          text: Colors.amber700,
          label: 'Pending Inspection',
          dot: Colors.amber500,
        };
    }
  };

  const getSeverityBadge = () => {
    switch (issue.severity) {
      case 'Critical':
        return { bg: Colors.rose100, text: Colors.rose600, label: 'Critical Hazard' };
      case 'High':
        return { bg: Colors.amber100, text: Colors.amber700, label: 'High Priority' };
      case 'Medium':
        return { bg: Colors.blue100, text: Colors.blue700, label: 'Medium' };
      default:
        return { bg: Colors.slate100, text: Colors.slate600, label: 'Low Risk' };
    }
  };

  const status = getStatusBadge();
  const severity = getSeverityBadge();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
        },
        isEscalated && styles.cardEscalated,
        issue.status === 'Restored' && styles.cardRestored,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Escalation High-Alert Banner */}
      {isEscalated ? (
        <View style={styles.escalationBanner}>
          <AlertTriangle size={13} color={Colors.white} />
          <Text style={styles.escalationBannerText}>
            ESCALATED TO HIGHER OFFICER ({ageDays}d old — SLA Breached)
          </Text>
        </View>
      ) : null}

      <View style={styles.topRow}>
        <View style={[styles.categoryPill, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9' }]}>
          {getCategoryIcon()}
          <Text style={[styles.categoryText, { color: colors.text }]}>{issue.category}</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View style={[styles.severityPill, { backgroundColor: severity.bg }]}>
            <Text style={[styles.severityText, { color: severity.text }]}>
              {severity.label}
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {issue.title}
      </Text>

      <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
        {issue.description}
      </Text>

      {/* Reported Defect Evidence Photo */}
      {issue.image_url ? (
        <View style={[styles.cardPhotoWrap, { borderColor: colors.border }]}>
          <Image
            source={{ uri: issue.image_url }}
            style={styles.cardPhoto}
            resizeMode="cover"
          />
        </View>
      ) : null}

      {/* Address & Pole Info */}
      <View style={styles.infoRow}>
        <MapPin size={14} color={colors.primary} style={styles.iconPin} />
        <Text style={[styles.addressText, { color: colors.textSecondary }]} numberOfLines={1}>
          {issue.address}
        </Text>
      </View>

      {/* Citizen Acceptance Action Box if Restored */}
      {showCitizenActions && issue.status === 'Restored' ? (
        <View style={styles.confirmBox}>
          <View style={styles.confirmHeader}>
            <CheckCircle2 size={16} color={Colors.amber700} />
            <Text style={styles.confirmHeaderText}>
              Officer marked Restored & Safe. Confirm fix?
            </Text>
          </View>
          <View style={styles.confirmButtons}>
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={(e) => {
                e.stopPropagation();
                if (onAccept) onAccept();
              }}
            >
              <Text style={styles.acceptButtonText}>Accept & Close</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.reopenButton}
              onPress={(e) => {
                e.stopPropagation();
                if (onReopen) onReopen();
              }}
            >
              <Text style={styles.reopenButtonText}>Still Defective</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Bottom Bar: Status, Pole #, Time */}
      <View style={styles.bottomBar}>
        <View style={[styles.statusBadge, { backgroundColor: status.bg, borderColor: status.border }]}>
          <View style={[styles.statusDot, { backgroundColor: status.dot }]} />
          <Text style={[styles.statusLabel, { color: status.text }]} numberOfLines={1}>
            {status.label}
          </Text>
        </View>

        <View style={styles.rightBottomWrap}>
          {issue.pole_number ? (
            <View style={styles.poleBadge}>
              <Hash size={11} color={Colors.slate500} />
              <Text style={styles.poleText} numberOfLines={1}>{issue.pole_number}</Text>
            </View>
          ) : null}

          <View style={styles.timeWrap}>
            <Clock size={12} color={Colors.slate400} />
            <Text style={styles.timeText}>
              {new Date(issue.created_at).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.slate200,
    shadowColor: Colors.slate900,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardEscalated: {
    borderColor: Colors.rose400,
    borderWidth: 1.5,
  },
  cardRestored: {
    borderColor: Colors.amber400,
    borderWidth: 1.5,
    backgroundColor: '#FFFDF5',
  },
  escalationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.rose600,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginBottom: 10,
  },
  escalationBannerText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  confirmBox: {
    backgroundColor: Colors.amber50,
    borderWidth: 1,
    borderColor: Colors.amber200,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  confirmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  confirmHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.amber900,
  },
  confirmButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: Colors.emerald600,
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
  },
  acceptButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  reopenButton: {
    flex: 1,
    backgroundColor: Colors.slate200,
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
  },
  reopenButtonText: {
    color: Colors.slate700,
    fontSize: 12,
    fontWeight: '700',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.slate100,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.slate800,
  },
  severityPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.slate900,
    lineHeight: 22,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: Colors.slate600,
    lineHeight: 18,
    marginBottom: 10,
  },
  cardPhotoWrap: {
    width: '100%',
    height: 140,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: Colors.slate100,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  cardPhoto: {
    width: '100%',
    height: '100%',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  iconPin: {
    flexShrink: 0,
  },
  addressText: {
    fontSize: 12,
    color: Colors.slate500,
    flex: 1,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.slate100,
    gap: 8,
  },
  rightBottomWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    flexShrink: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  poleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: Colors.slate100,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  poleText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate600,
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    color: Colors.slate400,
    fontWeight: '500',
  },
});
