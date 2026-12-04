import { useQuery } from '@tanstack/react-query';
import TrainingCards from '../components/home/TrainingCards';
import { registrationService } from '../services/registrationService';

export default function Register() {
  const { data: courses = [] } = useQuery({
    queryKey: ['courses'],
    queryFn: () => registrationService.getCourses().then((r) => r.data || []),
  });

  return (
    <div className="bg-white min-h-[70vh]">
      <TrainingCards courses={courses} />
    </div>
  );
}
