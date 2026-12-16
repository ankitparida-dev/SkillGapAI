import os
import tempfile
import unittest

import pandas as pd

from ml_engine.modules.gap_analyzer import generate_roadmap


class RoadmapTests(unittest.TestCase):
    def test_reads_saved_roadmap_schema_and_filters_to_target_role(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            path = os.path.join(temp_dir, "roadmaps.csv")
            pd.DataFrame([
                {
                    "role_id": "ROLE_001",
                    "target_role": "Cloud Platform Engineer",
                    "week_number": 2,
                    "milestone_title": "Provision infrastructure",
                    "learning_action": "Terraform",
                },
                {
                    "role_id": "ROLE_002",
                    "target_role": "Backend Engineer",
                    "week_number": 1,
                    "milestone_title": "Build an API",
                    "learning_action": "Terraform",
                },
            ]).to_csv(path, index=False)

            roadmap = generate_roadmap(
                ["terraform"], roadmaps_csv_path=path,
                target_role="Cloud Platform Engineer",
            )

        self.assertEqual(roadmap, [{
            "skill": "Terraform",
            "week": 2,
            "topic": "Provision infrastructure",
        }])


if __name__ == "__main__":
    unittest.main()
