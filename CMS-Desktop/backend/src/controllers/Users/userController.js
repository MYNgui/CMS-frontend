const bcrypt = require('bcryptjs'); // For password hashing
const UserModel = require("../../models/userModel");
const StatusModel = require("../../models/statusModel");
const jwt = require("jsonwebtoken");

const userController = {

    async createUser(req, res) {
      try {
        const data = req.body;
        
        const [validateEmailAndUsernameResult] = await UserModel.validateEmailAndUsername('C', data.email, data.username);
        if(validateEmailAndUsernameResult.length > 0) {
          let [existingUser] = validateEmailAndUsernameResult;

          if(existingUser.email === data.email && existingUser.username === data.username) {
            res.status(400).json({ errorType: 'DUP', errorFields: ['username', 'email'], error: 'Username and Email already exists. Please enter valid Username and Email.' });
          }
          else if(existingUser.email === data.email) {
            res.status(400).json({ errorType: 'DUP', errorFields: ['email'], error: 'Email already exists. Please enter a valid Email.' });
          }
          else if(existingUser.username === data.username) {
            res.status(400).json({ errorType: 'DUP', errorFields: ['username'], error: 'Username already exists. Please enter a valud Username.' });
          }

          return;
        }
        else {
          // Hash password before saving
          const hashedPassword = await bcrypt.hash(data.password, 10);
          data.password = hashedPassword;

          const [result] = await UserModel.createUser(data);

          res.status(201).json({ id: result.insertId, ...data });
        }
      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    },

    async updateUser(req, res) {
      try {
        let data = req.body;

        const [validateEmailAndUsernameResult] = await UserModel.validateEmailAndUsername('U', data.email, data.username);
        if(validateEmailAndUsernameResult.length > 0) {
          let [existingUser] = validateEmailAndUsernameResult;

          if(existingUser.email === data.email) {
            res.status(400).json({ errorType: 'DUP', errorFields: ['email'], error: 'Email already exists. Please enter a valid Email.' });
          }

          return;
        }
        else {
          data = {
            ...data,
            password: '',
          };

          // Only do hashing if got new password
          if(data.newPassword.trim() !== '') {
            // Hash password before saving
            const hashedPassword = await bcrypt.hash(data.newPassword, 10);
            data.password = hashedPassword;

            delete data.newPassword;
          }
          
          console.log(data);
          await UserModel.updateUser(data, req.params.username);

          const token = jwt.sign(
            { userDetails: data, },  // Payload
                process.env.JWT_SECRET,  // Secret key
            { expiresIn: "1h" } // Token expires in 1 hour
          );

          res.json({data, token});
        }
        
      } catch (err) {
        res.status(400).json({ error: err.message });
      }
    },

    async getAllUsers(req, res) {
        try {
          const [users] = await UserModel.getAllUsers();

          // Additional to get User Company & Status Details
          const updatedItems = await Promise.all(
            users.map(async (user) => {

                let [statusDetails] = await StatusModel.getStatusByCodeAndType(user.status, 'user');

                return {
                    ...user,
                    statusDetails,
                };
            })
        );

          res.json(updatedItems);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
    },

    async getAllRoles(req, res) {
        try {
          const [roles] = await UserModel.getAllRoles();
          res.json(roles);
        } catch (err) {
          res.status(500).json({ error: err.message });
        }
    },
};

module.exports = userController;