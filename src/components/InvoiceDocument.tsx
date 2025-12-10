/* src/components/InvoiceDocument.tsx */
import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 12, fontFamily: 'Helvetica' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 24, marginBottom: 10 },
  section: { marginBottom: 10 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#EEE', paddingVertical: 5 },
  headerRow: { flexDirection: 'row', backgroundColor: '#F5F5F5', paddingVertical: 5, borderBottomWidth: 1 },
  cellDesc: { flex: 3 },
  cellQty: { flex: 1, textAlign: 'center' },
  cellPrice: { flex: 1, textAlign: 'right' },
  total: { marginTop: 20, textAlign: 'right', fontSize: 18, fontWeight: 'bold' }
});

type InvoiceProps = {
  order: {
    id: string;
    created_at: string;
    total_amount: number;
    supplier: { name: string; inn?: string };
    buyer: { name: string; inn?: string };
    items: Array<{
      quantity: number;
      price_at_purchase: number;
      product: { name: string; sku: string };
    }>;
  };
};

export const InvoiceDocument = ({ order }: InvoiceProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>INVOICE</Text>
          <Text>Order ID: {order.id.slice(0, 8)}</Text>
          <Text>Date: {new Date(order.created_at).toLocaleDateString()}</Text>
        </View>
        <View>
          <Text style={{ fontWeight: 'bold' }}>SUPPLIER:</Text>
          <Text>{order.supplier?.name || 'Supplier Corp'}</Text>
        </View>
      </View>

      <View style={{ height: 1, backgroundColor: '#000', marginBottom: 20 }} />

      <View style={styles.section}>
        <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>BILL TO:</Text>
        <Text>{order.buyer?.name || 'Buyer LLC'}</Text>
      </View>

      <View style={{ marginTop: 20 }}>
        <View style={styles.headerRow}>
          <Text style={styles.cellDesc}>Item / SKU</Text>
          <Text style={styles.cellQty}>Qty</Text>
          <Text style={styles.cellPrice}>Price</Text>
          <Text style={styles.cellPrice}>Sum</Text>
        </View>

        {order.items.map((item, i) => (
          <View key={i} style={styles.row}>
            <Text style={styles.cellDesc}>
               {item.product.name} ({item.product.sku})
            </Text>
            <Text style={styles.cellQty}>{item.quantity}</Text>
            <Text style={styles.cellPrice}>{item.price_at_purchase}</Text>
            <Text style={styles.cellPrice}>
              {(item.quantity * item.price_at_purchase).toFixed(2)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.total}>
        {/* ИЗМЕНЕНО ТУТ: */}
        <Text>TOTAL: {Number(order.total_amount).toFixed(2)} UAH</Text>
      </View>

      <View style={{ position: 'absolute', bottom: 30, left: 30, right: 30, textAlign: 'center', color: 'grey', fontSize: 10 }}>
        <Text>Thank you for your business!</Text>
      </View>
    </Page>
  </Document>
);