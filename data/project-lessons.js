import ImageClassification from "@/components/lessons/ImageClassification";
import TreeCenters from "@/components/lessons/TreeCenters";
import GradeStatistics from "@/components/lessons/GradeStatistics";
import CarPrice from "@/components/lessons/CarPrice";
import BubbleSheets from "@/components/lessons/BubbleSheets";
import TraceLab from "@/components/lessons/TraceLab";
import PointLab from "@/components/lessons/PointLab";
import PlatformLab from "@/components/lessons/PlatformLab";
import WebLab from "@/components/lessons/WebLab";
import GoogleAuth from "@/components/lessons/GoogleAuth";
import CsvExplorer from "@/components/lessons/CsvExplorer";
import PixelLab from "@/components/lessons/PixelLab";

export const lessons = {
  "rgb-pixel-grid": <PixelLab />,
  "google-auth-profiles": <GoogleAuth />,
  "csv-cleaning": <CsvExplorer />,
  "platform-game": <PlatformLab />,
  "machine-learning-experiment": <PointLab kind="classification" />,
  "web-project": <WebLab />,
  "binary-search-tree-visualizer": <TraceLab kind="bst" />,
  "sorting-algorithm-visualizer": <TraceLab kind="sort" />,
  "my-linear-regression": <PointLab kind="regression" />,
  "image-classification-baselines": <ImageClassification />,
  "tree-centers": <><TraceLab kind="prune" /><TreeCenters /></>,
  "grade-statistics": <GradeStatistics />,
  "car-price-benchmark": <CarPrice />,
  "bubble-sheet-recognition": <BubbleSheets />,
};
