import { useCallback, useEffect, useReducer, useState } from 'react';

import styles from './App.module.css';
import About from './components/About/About';
import AppWindow from './components/AppWindow/AppWindow';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import ListNav from './components/ListNav/ListNav';
import Sidebar from './components/Sidebar/Sidebar';
import TapasMap from './components/TapasMap/TapasMap';
import { places } from './data/places';
import { useKeyboardNav } from './hooks/useKeyboardNav';
import { initialState, reducer } from './state';

const reduce = reducer(places.length);

/** How long the map waits for the sidebar to open or close before it recenters. */
const MAP_ZOOM_DELAY_MS = 600;

export default function App() {
  const [state, dispatch] = useReducer(reduce, initialState);
  const [mapLoaded, setMapLoaded] = useState(false);
  const placeOpen = state.currentIndex !== null;
  const handleMapLoad = useCallback(() => setMapLoaded(true), []);

  useKeyboardNav(dispatch, placeOpen);

  useEffect(() => {
    const timer = setTimeout(() => dispatch({ type: 'setMapZoomed', zoomed: placeOpen }), MAP_ZOOM_DELAY_MS);

    return () => clearTimeout(timer);
  }, [placeOpen]);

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
      <ListNav visible={placeOpen && !state.aboutVisible} onNavClick={(type) => dispatch({ type })} />
      <Footer aboutVisible={state.aboutVisible} pinActive={placeOpen} onAboutClick={() => dispatch({ type: 'toggleAbout' })} />
    </div>
  );
}
