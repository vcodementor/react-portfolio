import { useState } from 'react';

const useGlobalState = () => {
  const [state, setState] = useState({ darkMode: false, isMenuOpen: false });

  const dispatch = ({ type }) => {
    if (type === 'TOGGLE_THEME') setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
    if (type === 'TOGGLE_MENU') setState((prev) => ({ ...prev, isMenuOpen: !prev.isMenuOpen }));
    if (type === 'CLOSE_MENU') setState((prev) => ({ ...prev, isMenuOpen: false }));
  };

  return [state, dispatch];
};

export default useGlobalState;
