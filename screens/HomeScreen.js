import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

export default function HomeScreen() {
  const [expenses, setExpenses] = useState([]);

  // Fetch expenses every time screen gains focus
  useFocusEffect(
    useCallback(() => {
      const fetchExpenses = async () => {
        try {
          const storedExpenses = await AsyncStorage.getItem('expenses');
          if (storedExpenses) {
            const parsedExpenses = JSON.parse(storedExpenses);
            parsedExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));
            setExpenses(parsedExpenses);
          }
        } catch (error) {
          console.error('Error fetching expenses', error);
        }
      };
      fetchExpenses();
    }, [])
  );

  // Group expenses by date
  const groupedExpenses = expenses.reduce((acc, exp) => {
    const dateKey = new Date(exp.date).toDateString();
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(exp);
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <FlatList
        data={Object.keys(groupedExpenses)}
        keyExtractor={(item) => item}
        renderItem={({ item }) => (
          <View style={styles.dateGroup}>
            <Text style={styles.dateTitle}>{item}</Text>
            {groupedExpenses[item].map((exp, index) => (
              <View key={index} style={styles.expenseItem}>
                <Text>{exp.category}</Text>
                <Text>₹{exp.amount}</Text>
                {exp.note ? <Text style={styles.noteText}>{exp.note}</Text> : null}
              </View>
            ))}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:12, backgroundColor:'#fff' },
  dateGroup: { marginBottom:20 },
  dateTitle: { fontWeight:'700', fontSize:16, marginBottom:6 },
  expenseItem: { flexDirection:'row', justifyContent:'space-between', padding:8, backgroundColor:'#F5F5F5', borderRadius:8, marginVertical:2 },
  noteText: { color:'#666', fontSize:12, marginTop:2 }
});
