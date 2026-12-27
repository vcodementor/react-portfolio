import { useState } from 'react';

const useGlobalState = () => {
  const [state, setState] = useState({ darkMode: false });

  const dispatch = ({ type }) => {
    if (type === 'TOGGLE_THEME') setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  };

  return [state, dispatch];
};

export default useGlobalState;
