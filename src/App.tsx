import { useReducer } from 'react';

import styles from './App.module.css';
import About from './components/About/About';
import AppWindow from './components/AppWindow/AppWindow';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import { places } from './data/places';
import { initialState, reducer } from './state';

const reduce = reducer(places.length);

export default function App() {
  const [state, dispatch] = useReducer(reduce, initialState);
  const placeOpen = state.currentIndex !== null;

  return (
    <div className={styles.wrapper}>
      <Header />
      <AppWindow sliderActive={placeOpen} mapLoaded={false}>
        <About visible={state.aboutVisible} onClose={() => dispatch({ type: 'toggleAbout' })} />
      </AppWindow>
      <Footer aboutVisible={state.aboutVisible} pinActive={placeOpen} onAboutClick={() => dispatch({ type: 'toggleAbout' })} />
    </div>
  );
}
