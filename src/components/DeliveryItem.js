import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const DeliveryItem = ({ delivery, index, onComplete, showActions }) => {
  const { orderId, customerName, address, status } = delivery;
  const isPending = status === 'pending';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {index && <View style={styles.indexBadge}><Text style={styles.indexText}>{index}</Text></View>}
        <Text style={styles.orderId}>Order #{orderId}</Text>
        <View style={[styles.statusBadge, isPending ? styles.statusPending : styles.statusDelivered]}>
          <Text style={styles.statusText}>{status.toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.details}>
        <Text style={styles.label}>Customer:</Text>
        <Text style={styles.value}>{customerName}</Text>
        
        <Text style={styles.label}>Address:</Text>
        <Text style={styles.value}>{address}</Text>
      </View>

      {showActions && isPending && (
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={onComplete}
        >
          <Text style={styles.actionButtonText}>Mark Delivered</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10
  },
  indexBadge: {
    backgroundColor: '#0066cc',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  indexText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  orderId: {
    flex: 1,
    fontWeight: 'bold',
    fontSize: 16
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4
  },
  statusPending: {
    backgroundColor: '#fff3cd',
  },
  statusDelivered: {
    backgroundColor: '#d4edda',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333'
  },
  details: {
    marginBottom: 10
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginTop: 5
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333'
  },
  actionButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 10
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14
  }
});

export default DeliveryItem;
