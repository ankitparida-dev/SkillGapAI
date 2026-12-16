import os
import sys
import tempfile
import unittest
from unittest.mock import patch

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

ENGINE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ENGINE_DIR not in sys.path:
    sys.path.insert(0, ENGINE_DIR)

from app import add_persisted_roles, get_known_skills


class PersistedAnalysisDataTests(unittest.TestCase):
    def test_learned_roles_are_loaded_into_the_next_analysis_catalog(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            data_dir = os.path.join(temp_dir, "data", "processed")
            os.makedirs(data_dir)
            pd.DataFrame([{
                "role_id": "ROLE_001",
                "base_devtype": "Cloud Platform Engineer",
                "top_required_skills": "Kubernetes; Terraform",
            }]).to_csv(os.path.join(data_dir, "roles.csv"), index=False)

            vectorizer = TfidfVectorizer().fit(["Backend Engineer Python"])
            matrix = vectorizer.transform(["Backend Engineer Python"])
            records = [{
                "base_devtype": "Backend Engineer",
                "top_required_skills": "Python",
            }]

            with patch("app.BASE_DIR", temp_dir):
                updated_records, updated_matrix = add_persisted_roles(
                    records, matrix, vectorizer
                )

        self.assertEqual(len(updated_records), 2)
        self.assertEqual(updated_records[1]["base_devtype"], "Cloud Platform Engineer")
        self.assertEqual(updated_matrix.shape[0], 2)

    def test_skills_catalog_is_included_in_future_jd_extraction_vocabulary(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            skills_path = os.path.join(temp_dir, "skills.csv")
            pd.DataFrame({"skill_name": ["Kubernetes"]}).to_csv(skills_path, index=False)
            roles = pd.DataFrame({"top_required_skills": ["Python, SQL"]})

            known_skills = get_known_skills(roles, skills_path)

        self.assertEqual(known_skills, ["kubernetes", "python", "sql"])


if __name__ == "__main__":
    unittest.main()
