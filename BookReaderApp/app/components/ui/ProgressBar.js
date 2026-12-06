const ProgressBar = ({ current, total }) => {
  const percent = Math.round((current / total) * 100);
  return (
    <div className="w-full bg-gray-300 rounded-full h-4 my-4">
      <div
        className="bg-blue-500 h-4 rounded-full transition-all duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};
