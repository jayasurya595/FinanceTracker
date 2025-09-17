import React, { useRef, useState, useEffect } from 'react';
import { Text, View, StyleSheet, TextInput, TouchableOpacity, Platform, Alert } from 'react-native';
import DropDownPicker from "react-native-dropdown-picker";
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddExpenseScreen() {
  const amountRef = useRef(null);
  const noteRef = useRef(null);

  const [focusedInput, setFocusedInput] = useState(null);
  const [open, setOpen] = useState(false);   
  const [value, setValue] = useState(null);  
  const [items, setItems] = useState([]);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState('');

  // Load categories from AsyncStorage on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const storedCategories = await AsyncStorage.getItem('categories');
        if (storedCategories) {
          setItems(JSON.parse(storedCategories));
        } else {
          const defaultCategories = [
            { label: "Food", value: "food" },
            { label: "Transport", value: "transport" },
            { label: "Shopping", value: "shopping" },
            { label: "Bills", value: "bills" },
            { label: "Other", value: "other" },
          ];
          setItems(defaultCategories);
          await AsyncStorage.setItem('categories', JSON.stringify(defaultCategories));
        }
      } catch (error) {
        console.error('Error loading categories', error);
      }
    };
    loadCategories();
  }, []);

  const formatDate = (date) => {
    if (!date) return '';
    const day = date.getDate();
    const suffix = day % 10 === 1 && day !== 11 ? 'st' :
                   day % 10 === 2 && day !== 12 ? 'nd' :
                   day % 10 === 3 && day !== 13 ? 'rd' : 'th';
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return `${month} ${day}${suffix} ${year}`;
  };

  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  };

  const handleAddExpense = async () => {
    if (!amount || !value || !date) {
      Alert.alert('Required fields', 'Amount, Category, and Date are required');
      return;
    }

    const newExpense = {
      amount,
      category: value,
      note,
      date: date.toISOString()
    };

    try {
      const storedExpenses = await AsyncStorage.getItem('expenses');
      const expenses = storedExpenses ? JSON.parse(storedExpenses) : [];
      expenses.push(newExpense);
      await AsyncStorage.setItem('expenses', JSON.stringify(expenses));

      // Reset fields
      setAmount('');
      setValue(null);
      setNote('');
      setDate(new Date());

      Alert.alert('Success', 'Expense added successfully');
    } catch (error) {
      console.error('Error saving expense', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Amount Input */}
      <View style={styles.amountContainer}>
        <Text style={styles.amountlabel}>Enter Amount</Text>
        <TextInput
          ref={amountRef}
          style={[styles.amountinput, { borderColor: focusedInput === 'amount' ? '#4285F4' : '#ccc' }]}
          placeholder={'\u20B9 XXXX'}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          onFocus={() => setFocusedInput('amount')}
          onBlur={() => setFocusedInput(null)}
        />
      </View>

      {/* Category Dropdown */}
      <View style={styles.categoryContainer}>
        <Text style={styles.categoryLabel}>Category</Text>
        <DropDownPicker
          open={open}
          value={value}
          items={items}
          setOpen={setOpen}
          setValue={setValue}
          setItems={setItems}
          placeholder="Select a category"
          style={[styles.dropdown, { borderColor: open ? '#4285F4' : '#ccc' }]}
          dropDownContainerStyle={styles.dropdownContainer}
          listItemLabelStyle={({ item }) => ({
            color: item.value === value ? '#4285F4' : '#000',
            fontWeight: item.value === value ? '700' : '400',
          })}
          onOpen={() => setFocusedInput('category')}
          onClose={() => setFocusedInput(null)}
        />
      </View>

      {/* Date Picker */}
      <View style={styles.dateContainer}>
        <Text style={styles.dateLabel}>Select Date</Text>
        <View style={[styles.dateInput, { borderColor: focusedInput === 'date' ? '#4285F4' : '#ccc' }]}>
          <Text style={{ color: date ? '#000' : '#999', flex: 1 }}>{date ? formatDate(date) : 'Select the date'}</Text>
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <Ionicons name="calendar-outline" size={24} color="#000" />
          </TouchableOpacity>
        </View>
        {showDatePicker && (
          <DateTimePicker
            value={date || new Date()}
            mode="date"
            display="default"
            onChange={onChangeDate}
            {...(Platform.OS === 'ios' ? { themeVariant: 'light' } : {})}
            {...(Platform.OS === 'android' ? { textColor: '#000' } : {})}
          />
        )}
      </View>

      {/* Note Input */}
      <View style={styles.noteContainer}>
        <Text style={styles.noteLabel}>Note</Text>
        <TextInput
          ref={noteRef}
          style={[styles.noteInput, { borderColor: focusedInput === 'note' ? '#4285F4' : '#ccc' }]}
          placeholder="Type here"
          multiline
          value={note}
          onChangeText={setNote}
          onFocus={() => setFocusedInput('note')}
          onBlur={() => setFocusedInput(null)}
        />
      </View>

      {/* Add Expense Button */}
      <TouchableOpacity style={styles.addButton} onPress={handleAddExpense}>
        <Text style={styles.addButtonText}>Add Expense</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:12, gap:10, backgroundColor:'#fff' },
  amountlabel: { margin:4, fontSize:14, fontWeight:'700' },
  amountinput: { margin:4, backgroundColor:'#F5F5F5', borderWidth:1, borderRadius:12, height:55, width:'100%', paddingHorizontal:10 },
  amountContainer: { gap:5 },
  noteContainer: { gap:5 },
  noteLabel: { margin:4, fontSize:14, fontWeight:'700' },
  noteInput: { margin:4, backgroundColor:'#F5F5F5', borderWidth:1, borderRadius:12, height:150, textAlignVertical:'top', paddingHorizontal:10 },
  categoryContainer: { gap:5 },
  categoryLabel: { margin:4, fontSize:14, fontWeight:'700' },
  dropdown: { margin:4, backgroundColor:'#F5F5F5', borderRadius:12 },
  dropdownContainer: { margin:4, backgroundColor:'#F5F5F5' },
  dateContainer: { gap:5 },
  dateLabel: { margin:4, fontSize:14, fontWeight:'700' },
  dateInput: { margin:4, backgroundColor:'#F5F5F5', borderWidth:1, borderRadius:12, height:55, flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:10 },
  addButton: { marginTop:20, backgroundColor:'#000', paddingVertical:14, borderRadius:12, alignItems:'center' },
  addButtonText: { color:'#fff', fontSize:16, fontWeight:'700' }
});
