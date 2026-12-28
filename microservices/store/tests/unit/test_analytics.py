from datetime import datetime, timezone
from freezegun import freeze_time
import json
import logging
import pytest
import sys

sys.path.append("..")

from src import analytics

VALID_EVENT = {"name": "test", "properties": {"a": 1.3, "b": "2", "c": None, "d": True}}
VALID_ATTRIBUTES = {"b": "2", "d": "True"}
VALID_METRICS = {"a": 1.3}


@pytest.mark.parametrize(
    "event",
    [
        {},
        {"key": "value"},
        {"name": None},
        {"name": "test"},
        {"name": "test", "properties": 3},
    ],
)
def test_invalid_event_object(event):
    assert analytics.validate_event_object(event)[0] == False


def test_valid_event_object():
    assert analytics.validate_event_object(VALID_EVENT)[0] == True


@pytest.mark.parametrize(
    "properties,expected_attributes,expected_metrics",
    [
        ({}, {}, {}),
        ({"a": 1, "b": 8.5}, {}, {"a": 1, "b": 8.5}),
        ({"a": False, "b": "bee"}, {"a": "False", "b": "bee"}, {}),
        (
            VALID_EVENT["properties"],
            VALID_ATTRIBUTES,
            VALID_METRICS,
        ),
    ],
)
def test_event_properties(properties, expected_attributes, expected_metrics):
    actual_attributes, actual_metrics = analytics.categorize_event_properties(
        properties
    )
    assert actual_attributes == expected_attributes
    assert actual_metrics == expected_metrics


def test_publish_event(caplog):
    timestamp = datetime.now(tz=timezone.utc)
    timestamp_ms = round(timestamp.timestamp() * 1000)

    with freeze_time(timestamp):
        with caplog.at_level(logging.INFO):
            analytics.publish_event(VALID_EVENT)

        expected_emf_log = {
            "_aws": {
                "Timestamp": timestamp_ms,
                "CloudWatchMetrics": [
                    {
                        "Namespace": "AWS-Shop",
                        "Dimensions": [
                            []
                        ],
                        "Metrics": [
                            {
                                "Name": "EventCount",
                                "Unit": "Count"
                            }
                        ]
                    }
                ]
            },
            "EventCount": 1,
            "eventType": VALID_EVENT["name"],
            **VALID_ATTRIBUTES,
            **VALID_METRICS
        }
        assert json.dumps(expected_emf_log) in caplog.text
