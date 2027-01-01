import ImageAnalyzer from "./components/image-analyze/ImageAnalyzer";
import ModelInfoCard from "./components/model-info/ModelInfoCard";

export default function App() {
  return (
    <main className="container">
      <h1>DriveVision</h1>

      <ModelInfoCard />

      <ImageAnalyzer />
    </main>
  );
}
