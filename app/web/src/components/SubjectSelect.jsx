import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import pb from '@/lib/pocketbaseClient';
import { useAuth } from '@/contexts/AuthContext.jsx';

const SubjectSelect = ({ value, onValueChange, department, semester }) => {
  const { currentUser } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      if (!currentUser?.school_id) return;
      try {
        let filter = `school_id = "${currentUser.school_id}"`;
        if (department && department !== 'all') filter += ` && department = "${department}"`;
        if (semester && semester !== 'all') filter += ` && semester = "${semester}"`;

        const records = await pb.collection('subjects').getFullList({
          filter,
          sort: 'subject_name',
          $autoCancel: false
        });
        setSubjects(records);
      } catch (error) {
        console.error('Error fetching subjects:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubjects();
  }, [currentUser, department, semester]);

  return (
    <Select value={value} onValueChange={onValueChange} disabled={isLoading}>
      <SelectTrigger className="w-full text-gray-900">
        <SelectValue placeholder={isLoading ? "Loading..." : "Select Subject"} />
      </SelectTrigger>
      <SelectContent>
        {subjects.map((sub) => (
          <SelectItem key={sub.id} value={sub.id}>
            {sub.subject_name} ({sub.semester})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SubjectSelect;