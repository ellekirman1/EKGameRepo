import http.client
import json
from pathlib import Path
import sys
import tempfile
import threading
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server import make_server


class ScoresTest(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.database = Path(self.directory.name) / 'scores.sqlite3'
        self.start()

    def start(self):
        self.server = make_server(0, self.database)
        self.thread = threading.Thread(target=self.server.serve_forever)
        self.thread.start()

    def stop(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def tearDown(self):
        self.stop()
        self.directory.cleanup()

    def request(self, payload=None, path='/api/highscore'):
        connection = http.client.HTTPConnection('127.0.0.1', self.server.server_port)
        connection.request('POST' if payload is not None else 'GET', path,
                           json.dumps(payload) if payload is not None else None,
                           {'Content-Type': 'application/json'})
        response = connection.getresponse()
        result = response.status, response.read()
        connection.close()
        return result

    def score(self, username, value):
        status, body = self.request({'username': username, 'score': value})
        self.assertEqual(status, 200)
        return json.loads(body)['score']

    def test_persistence_and_monotonic_scores(self):
        self.assertEqual(self.score('Player', 12), 12)
        self.assertEqual(self.score('Player', 4), 12)
        self.assertEqual(self.score('Other', 3), 3)
        self.stop()
        self.start()
        self.assertEqual(self.score('Player', 0), 12)
        self.assertEqual(self.score("O'Brien 雪", 5), 5)

    def test_invalid_input_and_private_files(self):
        for value in [-1, 1.5, True, '12', None, 9007199254740992]:
            self.assertEqual(self.request({'username': 'Player', 'score': value})[0], 400)
        for username in ['', '   ', None, 'x' * 101]:
            self.assertEqual(self.request({'username': username, 'score': 1})[0], 400)
        for path in ['/data/scores.sqlite3', '/server.py', '/tests/', '/../server.py']:
            self.assertEqual(self.request(path=path)[0], 404)
        self.assertEqual(self.request(path='/')[0], 200)


if __name__ == '__main__':
    unittest.main()
