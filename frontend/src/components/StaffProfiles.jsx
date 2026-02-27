import { motion } from 'framer-motion';

const StaffProfiles = ({ staff }) => {
  if (!staff || staff.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No staff profiles available
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {staff.map((member, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          viewport={{ once: true }}
          className="bg-white rounded-lg shadow-lg overflow-hidden"
        >
          <div className="aspect-square overflow-hidden">
            <img
              src={member.photo || '/default-avatar.png'}
              alt={`${member.firstName} ${member.lastName}`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4">
            <h3 className="font-bold text-lg text-gray-800">
              {member.firstName} {member.lastName}
            </h3>
            <p className="text-sm text-gray-600 mt-1">{member.qualification}</p>
            <p className="text-sm text-blue-600 mt-2">{member.subjectsTaught}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default StaffProfiles;
