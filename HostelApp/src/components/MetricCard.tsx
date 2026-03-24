import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

interface MetricCardProps {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  value: string;
  color: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ icon, label, value, color }) => {
  return (
    <View style={[styles.metricCard, { borderColor: color + '15' }]}>
      <View style={[styles.metricIcon, { backgroundColor: color + '1A' }]}>
        <MaterialIcons name={icon} size={22} color={color} />
      </View>
      <View style={{ flex: 1, marginLeft: 20 }}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={[styles.metricValue, { color }]}>{value}</Text>
      </View>
      <MaterialIcons name="arrow-forward-ios" size={14} color={color + '55'} />
    </View>
  );
};

const styles = StyleSheet.create({
  metricCard: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  metricIcon: {
    padding: 12,
    borderRadius: 14,
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#546E7A',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
});
