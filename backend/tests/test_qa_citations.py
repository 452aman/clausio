from app.qa import normalize_citations, valid_citations


def test_model_specific_citation_markers_are_normalized():
    assert normalize_citations("five (5) years 【1†L4-L5】 and 【2】 and [3]") == "five (5) years [1] and [2] and [3]"


def test_normalized_markers_count_as_citations():
    assert valid_citations(normalize_citations("ok 【1†L4-L5】"), 3) == [1]
