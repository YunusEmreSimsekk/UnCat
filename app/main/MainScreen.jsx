import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ScrollView, Alert, RefreshControl, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { db } from '../../configs/FireBaseConfig';
import { collection, onSnapshot, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import moment from 'moment';
import { useNavigation } from 'expo-router';
import Icon from 'react-native-vector-icons/Feather';

const MainScreen = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const [polls, setPolls] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [optionVoteCounts, setOptionVoteCounts] = useState({});
  const [dateVoteCounts, setDateVoteCounts] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'polls'), (snapshot) => {
      const pollList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPolls(pollList);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (auth.currentUser) {
      const userVotesRef = doc(db, 'votes', auth.currentUser.uid);
      getDoc(userVotesRef)
        .then((docSnap) => {
          if (docSnap.exists()) {
            setUserVotes(docSnap.data());
          }
        })
        .catch((error) => {
          console.error('Error fetching user votes:', error);
        });
    }
  }, [auth.currentUser]);

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, []);

  const handleVote = async (pollId, optionIndex = null, dateIndex = null) => {
    const currentUser = auth.currentUser || { uid: 'anonymous' };
  
    if (dateIndex !== null) {
      const poll = polls.find((p) => p.id === pollId);
      if (poll && Array.isArray(poll.dates) && poll.dates[dateIndex]) {
        const selectedDate = moment(poll.dates[dateIndex].date.toDate());
        const currentDate = moment();
        const dayBeforeSelectedDate = selectedDate.clone().subtract(1, 'days');
  
        if (currentDate.isAfter(dayBeforeSelectedDate)) {
          Alert.alert('Vote Error', 'You can no longer vote for this poll.');
          return; 
        }
      }
    }
  
    try {
      const voteRef = doc(db, 'votes', currentUser.uid);
      const existingVotes = userVotes[pollId] || {};
  
      const newVote = {
        [pollId]: {
          ...existingVotes,
          ...(optionIndex !== null && { optionIndex }),
          ...(dateIndex !== null && { dateIndex }),
        },
      };
  
      await setDoc(voteRef, newVote, { merge: true });
  
      Alert.alert('Success', 'Your vote has been recorded!');
      setUserVotes((prevVotes) => ({
        ...prevVotes,
        [pollId]: {
          ...prevVotes[pollId],
          ...newVote[pollId],
        },
      }));
    } catch (error) {
      console.error('Error saving vote:', error);
      Alert.alert('Error', 'An error occurred, please try again.');
    }
  };
  
  const calculateDateVotes = async (pollId) => {
    try {
      const votesRef = collection(db, 'votes');
      const querySnapshot = await getDocs(votesRef);
      const dateCounts = {};
      const poll = polls.find((p) => p.id === pollId);

      if (poll && Array.isArray(poll.dates)) {
        poll.dates.forEach((_, index) => {
          dateCounts[index] = 0;
        });

        querySnapshot.docs.forEach((doc) => {
          const voteData = doc.data();
          if (voteData.hasOwnProperty(pollId)) {
            const { dateIndex } = voteData[pollId];
            if (dateIndex !== undefined) {
              dateCounts[dateIndex] += 1;
            }
          }
        });
      }

      return dateCounts;
    } catch (error) {
      console.error('Error fetching date votes:', error);
      return {};
    }
  };

  useEffect(() => {
    const fetchOptionVotes = async () => {
      const optionCounts = {};
      for (const poll of polls) {
        optionCounts[poll.id] = await calculateOptionVotes(poll.id);
      }
      setOptionVoteCounts(optionCounts);
    };

    const fetchDateVotes = async () => {
      const dateCounts = {};
      for (const poll of polls) {
        dateCounts[poll.id] = await calculateDateVotes(poll.id);
      }
      setDateVoteCounts(dateCounts);
    };

    if (polls.length > 0) {
      fetchOptionVotes();
      fetchDateVotes();
    }
  }, [polls]);

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      const snapshot = await getDocs(collection(db, 'polls'));
      const pollList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setPolls(pollList);
    } catch (error) {
      console.error('Error refreshing polls:', error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/Onboarding.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.headerContainer}>
          <Icon
            name="plus"
            size={24}
            color="#000"
            onPress={() => router.push('/main/CreatePollScreen')}
          />
        </View>

        {polls.map((poll, pollIndex) => {
          const isPollEnded =
            Array.isArray(poll.dates) &&
            poll.dates.some((dateData) => moment().isAfter(moment(dateData.date.toDate())));

          return (
            <View key={poll.id} style={styles.pollCard}>

              <Text style={styles.title}>{poll.title}</Text>

              {isPollEnded && (
                <Text style={styles.pollEndedText}>Poll ended</Text>
              )}

              {poll.options
                .filter((option) => option.trim() !== '')
                .map((option, index) => (
                  <View key={index} style={styles.optionContainer}>
                    <Text style={styles.optionText}>{option}</Text>

                    <View style={styles.voteButtonContainer}>
                      <Text style={styles.voteCount}>
                        {optionVoteCounts[poll.id] ? optionVoteCounts[poll.id][index] || 0 : 0}
                      </Text>

                      <Button
                        title="Vote"
                        onPress={() => handleVote(poll.id, index)}
                        color={userVotes[poll.id]?.optionIndex === index ? 'black' : '#EED1FF'}
                        disabled={isPollEnded}
                      />
                    </View>
                  </View>
                ))}

              {Array.isArray(poll.dates) &&
                poll.dates.map((dateData, index) => (
                  <View key={index} style={styles.optionContainer}>
                    <Text style={styles.optionText}>
                      {`${moment(dateData.date.toDate()).format('DD.MM.YYYY')} - ${moment(dateData.time.toDate()).format('HH:mm')}`}
                    </Text>

                    <View style={styles.voteButtonContainer}>
                      <Text style={styles.voteCount}>
                        {dateVoteCounts[poll.id] ? dateVoteCounts[poll.id][index] || 0 : 0}
                      </Text>

                      <Button
                        title="Vote"
                        onPress={() => handleVote(poll.id, null, index)}
                        color={userVotes[poll.id]?.dateIndex === index ? 'black' : '#EED1FF'}
                        disabled={isPollEnded}
                      />
                    </View>
                  </View>
                ))}

              {pollIndex < polls.length - 1 && <View style={styles.divider} />}
            </View>
          );
        })}

        {polls.length === 0 && (
          <Text style={styles.noPollsText}>There are currently no polls to show.</Text>
        )}
      </ScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingTop: 80,
    padding: 10,
  },
  headerContainer: {
    alignItems: 'center',
  },
  pollCard: {
    borderRadius: 16,
    paddingHorizontal: 16,
    shadowColor: '#000',
  },
  title: {
    fontSize: 22,
    fontWeight: '500',
    marginBottom: 8,
  },
  optionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#F6F7F9',
    borderRadius: 16,
    marginVertical: 8,
    paddingHorizontal: 10,
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  voteButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  voteCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
    marginRight: 8,
  },
  noPollsText: {
    textAlign: 'center',
    color: '#888',
    fontSize: 16,
    fontStyle: 'italic',
  },
  divider: {
    height: 1,
    backgroundColor: '#F6F7F9',
    marginVertical: 16,
  },
  pollEndedText: {
    fontSize: 16,
    fontWeight: '500',
    color: 'black',
    marginBottom: 8,
    textAlign: 'center',
  },
});

export default MainScreen;

