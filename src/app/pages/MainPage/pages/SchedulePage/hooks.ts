import { useHistory } from 'react-router';
export const useToScheduleDetails = () => {
  const history = useHistory();
  return {
    toDetails: (orgId: string, scheduleId?: string) => {
      if (scheduleId) {
        history.push(`/schedules/${scheduleId}`);
      } else {
        history.replace(`/schedules`);
      }
    },
  };
};
