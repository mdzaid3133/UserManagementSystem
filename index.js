import { faker } from '@faker-js/faker';
import mysql from 'mysql2';
import express from 'express';
import path from 'path';
import methodOverride from 'method-override';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const app = express();
const port = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
  password: '159753',
});

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.userName(),
    faker.internet.email(),
    faker.internet.password(),
  ];
}
//user count route
app.get('/', (req, res) => {
  let q = 'SELECT count(*) from user';
  connection.query(q, (err, result) => {
    try {
      if (err) throw err;
      let userCounts = result[0]['count(*)'];
      res.render('home', { userCounts });

    } catch (err) {
      console.log(err);
      res.send('some error in database!!!');
    }
  })
})

//show user route
app.get('/users', (req, res) => {
  let q = `SELECT * from user`;
  connection.query(q, (err, result) => {
    try {
      if (err) throw err;
      let users = result;
      res.render('users', { users });

    } catch (err) {
      console.log(err);
      res.send('some error in database!!!');
    }
  });
});

//edit user route
app.get('/user/:id/edit', (req, res) => {
  let { id } = req.params;
  let q = `SELECT * from user WHERE id = '${id}'`;
  connection.query(q, (err, result) => {
    try {
      if (err) throw err;
      let user = result[0];
      res.render('edit', { user });

    } catch (err) {
      console.log(err);
      res.send('some error in database!!!');
    }
  });
});

//update
app.patch('/user/:id', (req, res) => {
  let { id } = req.params;
  let { username, password } = req.body;
  let q = `SELECT * from user WHERE id= '${id}'`;
  connection.query(q, (err, result) => {
    try {
      if (err) throw err;
      let user = result[0];
      if (user.password === password) {
        let q = `UPDATE user SET username = '${username}' WHERE id = '${id}'`;
        connection.query(q, (err, result) => {
          try {
            if (err) throw err;
            res.redirect('/users');
          } catch (err) {
            res.send('some error in database!!!');
          }
        });
      }
      else {
        res.send('Wrong Password Please re-enter !!!!');
      }

    } catch (err) {
      console.log(err);
      res.send('some error in database!!!');
    }
  });
});

// SHOW ADD USER FORM ROUTE

app.get('/user/add', (req, res) => {
  res.render('add.ejs');
})

// ADD USER ROUTE HERE
app.post('/user', (req, res) => {
  let id = uuidv4();
  let { username, password, useremail } = req.body;
  let q = `INSERT INTO user VALUES ('${id}', '${username}', '${useremail}', '${password}')`;
  connection.query(q, (err, result) => {
    try {
      if (err) throw err;
      res.redirect('/users');
    } catch (err) {
      res.send('some error in database!!!');
    }
  });

});


//Delete user route

app.get('/user/:id/delete', (req, res) => {
  let { id } = req.params;
  res.render('delete.ejs', { id });
})


app.delete("/user/:id", (req, res) => {
  const { id } = req.params;
  const { username, password } = req.body;
  // Step 1: Verify user credentials
  const checkQuery = `SELECT * FROM user WHERE id = ? AND password = ?`;

  connection.query(checkQuery, [id, password], (err, results) => {
    if (err) {
      console.error(err);
      return res.send("Database error while verifying user.");
    }

    // Step 2: If user not found or password incorrect
    if (results.length === 0) {
      res.render('error.ejs',{title :"Incorrect usernaem and Password", message:"please provide correct details!!!"} );
    }

    // Step 3: Delete user if password matches
    const deleteQuery = `DELETE FROM user WHERE id = ?`;
    connection.query(deleteQuery, [id], (err2, result) => {
      if (err2) {
        console.error(err2);
        return res.send("Error deleting user from database.");
      }
      console.log(`User with ID ${id} deleted successfully.`);
      res.redirect("/users");
    });
  });
});


//SEARCH ROUT
app.post('/search', (req, res) => {
  let { username } = req.body;
  let q = `SELECT * from user WHERE username = '${username}'`;
  connection.query(q, (err, result) => {
    try {
      if (err) throw err;
      let user = result[0];
      result.length > 0 ? res.render('user', { user }) : res.send('Wrong username Please re-enter !!!!');
    } catch (err) {
      console.log(err);
      res.send('some error in database!!!');
    }
  });
})
app.listen(port, () => {
  console.log(`server is running port no : ${port}`)
});
// BVSkUjLoBHkzRF8
