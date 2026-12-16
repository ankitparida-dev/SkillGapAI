import os
import tempfile
import unittest

import pandas as pd

from ml_engine.modules import dataset_expander


class DatasetExpanderTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        dataset_expander.ROLES_CSV = os.path.join(self.temp_dir.name, "roles.csv")
        dataset_expander.SKILLS_CSV = os.path.join(self.temp_dir.name, "skills.csv")
        dataset_expander.ROADMAPS_CSV = os.path.join(self.temp_dir.name, "roadmaps.csv")

    def test_jd_role_skills_and_roadmap_are_saved_and_merged_without_duplicates(self):
        self.assertTrue(dataset_expander.add_new_role_to_dataset(
            "Cloud Platform Engineer",
            ["Kubernetes", "Terraform"],
            [{"skill": "Kubernetes", "week": 1, "topic": "Deploy a cluster"}],
        ))
        self.assertTrue(dataset_expander.add_new_role_to_dataset(
            "Cloud Platform Engineer",
            ["Terraform", "AWS"],
            [
                {"skill": "Kubernetes", "week": 1, "topic": "Deploy a cluster"},
                {"skill": "Terraform", "week": 2, "topic": "Provision infrastructure"},
            ],
        ))

        roles = pd.read_csv(dataset_expander.ROLES_CSV)
        skills = pd.read_csv(dataset_expander.SKILLS_CSV)
        roadmaps = pd.read_csv(dataset_expander.ROADMAPS_CSV)

        self.assertEqual(len(roles), 1)
        self.assertEqual(roles.iloc[0]["role_id"], "ROLE_001")
        self.assertEqual(
            set(roles.iloc[0]["top_required_skills"].split(";")),
            {"Kubernetes", "Terraform", "AWS"},
        )
        self.assertEqual(set(skills["skill_name"]), {"Kubernetes", "Terraform", "AWS"})
        self.assertEqual(len(roadmaps), 2)
        self.assertTrue((roadmaps["target_role"] == "Cloud Platform Engineer").all())
        self.assertEqual(set(roadmaps["learning_action"]), {"Kubernetes", "Terraform"})


if __name__ == "__main__":
    unittest.main()
