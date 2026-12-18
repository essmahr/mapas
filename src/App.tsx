import { useCallback, useReducer, useState } from 'react';

import styles from './App.module.css';
import About from './components/About/About';
import AppWindow from './components/AppWindow/AppWindow';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import Sidebar from './components/Sidebar/Sidebar';
import TapasMap from './components/TapasMap/TapasMap';
import { places } from './data/places';
import { initialState, reducer } from './state';

const reduce = reducer(places.length);

export default function App() {
  const [state, dispatch] = useReducer(reduce, initialState);
  const [mapLoaded, setMapLoaded] = useState(false);
  const placeOpen = state.currentIndex !== null;
  const handleMapLoad = useCallback(() => setMapLoaded(true), []);

  return (
    <div className={styles.wrapper}>
      <Header />
      <AppWindow sliderActive={placeOpen} mapLoaded={mapLoaded}>
        <About visible={state.aboutVisible} onClose={() => dispatch({ type: 'toggleAbout' })} />
        <TapasMap
          places={places}
          activeIndex={state.currentIndex}
          zoomed={state.mapZoomed}
          onSelect={(index) => dispatch({ type: 'select', index })}
          onLoad={handleMapLoad}
        />
        <Sidebar places={places} currentIndex={state.currentIndex} />
      </AppWindow>
      <Footer aboutVisible={state.aboutVisible} pinActive={placeOpen} onAboutClick={() => dispatch({ type: 'toggleAbout' })} />
    </div>
  );
}
