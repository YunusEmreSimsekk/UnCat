import React, { useState, useCallback, useEffect } from 'react';
import { View, TextInput, Button, Alert, ScrollView, Text, StyleSheet, Platform, ImageBackground, TouchableOpacity, Linking } from 'react-native';
import CalendarPicker from 'react-native-calendar-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { db } from '../../configs/FireBaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth } from '../../configs/FireBaseConfig';
import { useNavigation } from 'expo-router';

const CreatePollScreen = () => {
  const navigation = useNavigation();
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState(['', '', '']);

 
  const [selectingEndDate, setSelectingEndDate] = useState(false); 
  const [dates, setDates] = useState([null, null, null]); 
  const [times, setTimes] = useState([null, null, null]); 
  const [showTimePicker, setShowTimePicker] = useState([false, false, false]); 

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, []);

  const handleInputChange = useCallback((index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  }, [options]);

  const handleDateChange = (index, selectedDate) => {
    const newDates = [...dates];
    newDates[index] = selectedDate;
    setDates(newDates);
  };

  const handleTimeChange = (index, selectedTime) => {
    const newTimes = [...times];
    newTimes[index] = selectedTime;
    setTimes(newTimes);
    toggleTimePicker(index, false);
  };

  const toggleTimePicker = (index, value) => {
    const newShowTimePicker = [...showTimePicker];
    newShowTimePicker[index] = value;
    setShowTimePicker(newShowTimePicker);
  };

  const checkDateConflicts = () => {
    const formattedDateTimes = dates.map((date, index) => {
      const time = times[index];
      if (date && time) {
        const [hours, minutes] = [
          new Date(time).getHours(),
          new Date(time).getMinutes(),
        ];
        const combinedDate = new Date(date);
        combinedDate.setHours(hours, minutes);
        return combinedDate.getTime();
      }
      return null;
    });

    for (let i = 0; i < formattedDateTimes.length; i++) {
      for (let j = i + 1; j < formattedDateTimes.length; j++) {
        if (formattedDateTimes[i] === formattedDateTimes[j]) {
          return true; 
        }
      }
    }
    return false; 
  };

  const openMailApp = () => {
    const formatDate = (date) => {
      if (!date) return 'Not Provided';
      const d = new Date(date);
      return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    };

    const subject = encodeURIComponent('New Poll Created');

    const formattedOptions = options
      .map((option, index) => `${index + 1}. ${option}`)
      .join('\n');

    const body = encodeURIComponent(
      `A new poll has been created!\n\n` +
      `Poll Title: ${title}\n\n` +
      `Options:\n${formattedOptions}\n\n` +
      `Created By: ${auth.currentUser.email || 'Unknown'}\n\n` +
      `Thank you!`
    );

    const emailUrl = `mailto:?subject=${subject}&body=${body}`;

    Linking.openURL(emailUrl).catch((err) =>
      console.error('Error opening mail app:', err)
    );
  };

  const handleSavePoll = async () => {
    if (!auth.currentUser || !auth.currentUser.email) {
      Alert.alert(
        'Not Logged In',
        'You need to log in with your email to create a poll.'
      );
      navigation.navigate('main/MainScreen');
      return;
    }
  
    if (
      !title ||
      options.some((option) => !option) ||
      dates.some((date) => !date) ||
      times.some((time) => !time) 
    ) {
      Alert.alert('Error', 'Please fill in all fields!');
      navigation.navigate('main/MainScreen');
      return;
    }
  
    if (checkDateConflicts()) {
      Alert.alert('Error', 'Dates and times cannot overlap. Please select unique values.');
      navigation.navigate('main/MainScreen');
      return;
    }
  
    const pollData = {
      title,
      options,
      dates: dates.map((date, index) => ({
        date,
        time: times[index],
      })),
      createdBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
    };
  
    try {
      await addDoc(collection(db, 'polls'), pollData);
      openMailApp();
      Alert.alert('Success', 'Poll created successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('main/MainScreen') },
      ]);
    } catch (error) {
      console.error('Error while saving the poll:', error);
      Alert.alert('Error', 'An error occurred, please try again.', [
        { text: 'OK', onPress: () => navigation.navigate('main/MainScreen') },
      ]);
    }
  };


  return (
    <ScrollView style={styles.container}>
      <ImageBackground 
        source={require('../../assets/images/Onboarding.png')} 
        style={styles.background}
      >
        <Text style={styles.label}>Poll Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Poll Name"
          value={title}
          onChangeText={setTitle}
        />
        {options.map((option, index) => (
          <View key={index}>
            <Text style={styles.label}>Option {index + 1}</Text>
            <TextInput
              style={styles.input}
              placeholder={`Option ${index + 1}`}
              value={option}
              onChangeText={(text) => handleInputChange(index, text)}
            />
          </View>
        ))}

        <View style={styles.divider} />

        {dates.map((date, index) => (
          <View key={index} style={styles.dateTimePickerContainer}>
            <Text style={styles.label}>Date Option {index + 1}</Text>
            <CalendarPicker
              onDateChange={(selectedDate) => handleDateChange(index, selectedDate)}
              minDate={new Date()}
              selectedDayColor="#EED1FF"
              todayBackgroundColor="#D3D3D3"
              textStyle={{ color: '#000' }}
              style={styles.calendarPicker}
            />
            <TouchableOpacity
              style={styles.timeButton}
              onPress={() => toggleTimePicker(index, true)}
            >
              <Text style={styles.timeButtonText}>Select Time</Text>
            </TouchableOpacity>
            {showTimePicker[index] && (
              <DateTimePicker
                value={times[index] || new Date()}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedTime) =>
                  selectedTime && handleTimeChange(index, selectedTime)
                }
              />
            )}
            {index < dates.length - 1 && <View style={styles.divider} />}
          </View>
        ))}

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.customButton} onPress={handleSavePoll}>
            <Text style={styles.buttonText}>Create</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingTop: 0},
  background: {
    paddingTop: 80,
    padding: 32,
    flex: 1,
    alignItems: 'left',
  },
  label: { marginVertical: 8, fontWeight: 'medium', color: '#000' ,fontSize: 18,},
  input: {
    backgroundColor: '#F6F7F9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    color: '#8D91A1',
  },
  dateTimePickerContainer: { marginBottom: 20 },
  buttonContainer: { marginTop: 10, borderRadius: 5 },
  customButton: {
    backgroundColor: 'black',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  timeButton: {
    backgroundColor: 'black',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 16,
  },
  timeButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  calendarPicker: {
    backgroundColor: '#F6F7F9',
    borderRadius: 8,
    marginBottom: 20,
    padding: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 10,
  },
});

export default CreatePollScreen;

