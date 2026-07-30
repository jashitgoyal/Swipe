import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { SwipeCard } from './SwipeCard';

export function SwipeDeck({ jobs, onSwipeComplete }) {
  const visibleJobs = jobs.slice(0, 3).reverse();

  const handleSwipe = useCallback((direction) => {
    if (jobs.length > 0) {
      onSwipeComplete(jobs[0].job_id, direction);
    }
  }, [jobs, onSwipeComplete]);

  return (
    <View style={styles.deck}>
      {visibleJobs.map((job, idx) => {
        const realIndex = visibleJobs.length - 1 - idx;
        return (
          <SwipeCard 
            key={job.job_id} 
            job={job} 
            onSwipe={handleSwipe} 
            stackIndex={realIndex} 
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  deck: {
    flex: 1, 
    position: 'relative'
  }
});
