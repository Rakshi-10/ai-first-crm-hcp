import { useEffect } from "react";
import { useDispatch } from "react-redux";

import LogInteractionScreen from "./components/LogInteractionScreen";
import { loadDashboardData } from "./features/crm/crmSlice";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadDashboardData());
  }, [dispatch]);

  return <LogInteractionScreen />;
};

export default App;
