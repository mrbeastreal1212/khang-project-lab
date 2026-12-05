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

import ImageLab from "@/components/lessons/ImageLab";
import FaceBookDetector from "@/components/lessons/FaceBookDetector";
import BlogNotebook from "@/components/lessons/BlogNotebook";
import AirplaneCrashes from "@/components/lessons/AirplaneCrashes";

import TrafficAccidents from "@/components/lessons/TrafficAccidents";
import AnimeWebsite from "@/components/lessons/AnimeWebsite";
import EmailAccounts from "@/components/lessons/EmailAccounts";

import StudyTables from "@/components/lessons/StudyTables";

import NotebookDataLab from "@/components/lessons/NotebookDataLab";
import ConcertTickets from "@/components/lessons/ConcertTickets";
import FakeStoreCatalog from "@/components/lessons/FakeStoreCatalog";
import ProductPagination from "@/components/lessons/ProductPagination";
import ProductInventory from "@/components/lessons/ProductInventory";

export const lessons = {
  "coffee-sales": <NotebookDataLab kind="coffee" />,
  "advertising-revenue": <NotebookDataLab kind="advertising" />,
  "hockey-roster-cleaning": <NotebookDataLab kind="hockey" />,
  "dogs-vs-cats": <ImageLab kind="pets" />,
  "concert-ticket-practice": <ConcertTickets />,
  "fake-store-catalog": <FakeStoreCatalog />,
  "product-pagination": <ProductPagination />,
  "product-inventory": <ProductInventory />,
  "student-filters": <StudyTables kind="student" />,
  "payroll-filters": <StudyTables kind="payroll" />,
  "car-fleet-analysis": <StudyTables kind="fleet" />,
  "house-price-regression": <StudyTables kind="house" />,
  "laptop-price-regression": <StudyTables kind="laptop" />,
  "traffic-accidents": <TrafficAccidents />,
  "anime-website": <AnimeWebsite />,
  "email-account-lab": <EmailAccounts />,
  "apples-vs-tomatoes": <ImageLab />,
  "detect-face-and-book": <FaceBookDetector />,
  "local-blog": <BlogNotebook />,
  "airplane-crashes": <AirplaneCrashes />,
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
